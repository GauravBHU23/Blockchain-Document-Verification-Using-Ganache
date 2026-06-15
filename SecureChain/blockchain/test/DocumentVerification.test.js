const DocumentVerification = artifacts.require("DocumentVerification");

contract("DocumentVerification", (accounts) => {
  const [owner, requester, stranger] = accounts;

  let contract;
  const DOC_ID  = "doc-001-test";
  const DOC_HASH = "a".repeat(64); // mock SHA-256 hex

  beforeEach(async () => {
    contract = await DocumentVerification.new();
  });

  describe("storeDocument", () => {
    it("stores a document and emits DocumentStored event", async () => {
      const tx = await contract.storeDocument(DOC_ID, DOC_HASH, owner, { from: owner });
      const event = tx.logs[0];
      assert.equal(event.event, "DocumentStored");
      assert.equal(event.args.documentId, DOC_ID);
    });

    it("rejects duplicate document IDs", async () => {
      await contract.storeDocument(DOC_ID, DOC_HASH, owner, { from: owner });
      try {
        await contract.storeDocument(DOC_ID, DOC_HASH, owner, { from: owner });
        assert.fail("Expected revert");
      } catch (err) {
        assert.include(err.message, "already stored");
      }
    });
  });

  describe("verifyDocument", () => {
    beforeEach(async () => {
      await contract.storeDocument(DOC_ID, DOC_HASH, owner, { from: owner });
    });

    it("returns true for matching hash", async () => {
      const valid = await contract.verifyDocument(DOC_ID, DOC_HASH);
      assert.isTrue(valid);
    });

    it("returns false for tampered hash", async () => {
      const valid = await contract.verifyDocument(DOC_ID, "b".repeat(64));
      assert.isFalse(valid);
    });
  });

  describe("access control", () => {
    beforeEach(async () => {
      await contract.storeDocument(DOC_ID, DOC_HASH, owner, { from: owner });
    });

    it("owner always has access", async () => {
      const access = await contract.hasAccess(DOC_ID, owner);
      assert.isTrue(access);
    });

    it("grants and revokes access", async () => {
      await contract.grantAccess(DOC_ID, requester, { from: owner });
      assert.isTrue(await contract.hasAccess(DOC_ID, requester));

      await contract.revokeAccess(DOC_ID, requester, { from: owner });
      assert.isFalse(await contract.hasAccess(DOC_ID, requester));
    });

    it("stranger cannot grant access", async () => {
      try {
        await contract.grantAccess(DOC_ID, requester, { from: stranger });
        assert.fail("Expected revert");
      } catch (err) {
        assert.include(err.message, "not the document owner");
      }
    });
  });

  describe("revokeDocument", () => {
    it("invalidates the document and rejects verification", async () => {
      await contract.storeDocument(DOC_ID, DOC_HASH, owner, { from: owner });
      await contract.revokeDocument(DOC_ID, { from: owner });
      const valid = await contract.verifyDocument(DOC_ID, DOC_HASH);
      assert.isFalse(valid);
    });
  });
});
