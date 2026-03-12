const { describe, it } = require('node:test');
const assert = require('node:assert');
const { Asset } = require('./asset');

describe('Asset', () => {
  it('should create a valid asset', () => {
    const asset = new Asset({
      id: '1',
      name: 'Test Property',
      type: 'real-estate',
      value: 100000,
      owner: 'user-1',
    });

    assert.strictEqual(asset.name, 'Test Property');
    assert.strictEqual(asset.status, 'pending');
  });

  it('should validate required fields', () => {
    const asset = new Asset({ id: '1' });
    const errors = asset.validate();

    assert.ok(errors.length > 0);
    assert.ok(errors.includes('Name is required'));
    assert.ok(errors.includes('Type is required'));
    assert.ok(errors.includes('Owner is required'));
  });

  it('should reject non-positive values', () => {
    const asset = new Asset({
      id: '1',
      name: 'Test',
      type: 'bond',
      value: -100,
      owner: 'user-1',
    });
    const errors = asset.validate();

    assert.ok(errors.includes('Value must be a positive number'));
  });

  it('should serialize to JSON correctly', () => {
    const asset = new Asset({
      id: '1',
      name: 'Test',
      type: 'equity',
      value: 5000,
      owner: 'user-1',
    });
    const json = asset.toJSON();

    assert.strictEqual(json.id, '1');
    assert.ok(json.createdAt);
  });
});
