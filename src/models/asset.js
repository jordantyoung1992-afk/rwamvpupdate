class Asset {
  constructor({ id, name, type, value, owner, status = 'pending' }) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.value = value;
    this.owner = owner;
    this.status = status;
    this.createdAt = new Date().toISOString();
  }

  validate() {
    const errors = [];
    if (!this.name) errors.push('Name is required');
    if (!this.type) errors.push('Type is required');
    if (typeof this.value !== 'number' || this.value <= 0) {
      errors.push('Value must be a positive number');
    }
    if (!this.owner) errors.push('Owner is required');
    return errors;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      value: this.value,
      owner: this.owner,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

module.exports = { Asset };
