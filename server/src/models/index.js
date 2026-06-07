const { DataTypes, Sequelize } = require('sequelize');

const databaseUrl =
  process.env.DATABASE_URL || 'postgres://grifap:grifap@localhost:5432/grifap';

const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',
  logging: process.env.SEQUELIZE_LOGGING === 'true' ? console.log : false,
});

const Taxpayer = sequelize.define(
  'Taxpayer',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    gstin: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    legalName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tradeName: DataTypes.STRING,
    state: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    sector: {
      type: DataTypes.STRING(96),
      allowNull: false,
    },
    registrationDate: DataTypes.DATEONLY,
    status: {
      type: DataTypes.ENUM('active', 'suspended', 'cancelled', 'watchlist'),
      defaultValue: 'active',
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  },
  {
    indexes: [{ fields: ['gstin'] }, { fields: ['state', 'sector'] }],
  },
);

const Return = sequelize.define(
  'Return',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    period: {
      type: DataTypes.STRING(16),
      allowNull: false,
    },
    taxableValue: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0,
    },
    inputTaxCredit: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0,
    },
    outputTax: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0,
    },
    filedAt: DataTypes.DATE,
    filedLate: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: 'returns',
    indexes: [{ fields: ['period'] }],
  },
);

const EWayBill = sequelize.define(
  'EWayBill',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    ewbNo: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    originState: DataTypes.STRING(64),
    destinationState: DataTypes.STRING(64),
    vehicleNo: DataTypes.STRING(32),
    invoiceValue: {
      type: DataTypes.DECIMAL(14, 2),
      defaultValue: 0,
    },
    generatedAt: DataTypes.DATE,
    validUntil: DataTypes.DATE,
  },
  {
    indexes: [{ fields: ['vehicleNo'] }, { fields: ['generatedAt'] }],
  },
);

const AnprEntry = sequelize.define(
  'AnprEntry',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    cameraId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    vehicleNo: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    checkpoint: DataTypes.STRING,
    capturedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    confidence: {
      type: DataTypes.FLOAT,
      defaultValue: 0.95,
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  },
  {
    indexes: [{ fields: ['vehicleNo'] }, { fields: ['capturedAt'] }],
  },
);

const RiskScore = sequelize.define(
  'RiskScore',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
        max: 100,
      },
    },
    level: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      allowNull: false,
    },
    drivers: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    modelVersion: {
      type: DataTypes.STRING,
      defaultValue: 'demo-heuristic-v1',
    },
    scoredAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    indexes: [{ fields: ['level'] }, { fields: ['scoredAt'] }],
  },
);

Taxpayer.hasMany(Return, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
Return.belongsTo(Taxpayer);

Taxpayer.hasMany(EWayBill, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
EWayBill.belongsTo(Taxpayer);

Taxpayer.hasMany(RiskScore, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
RiskScore.belongsTo(Taxpayer);

EWayBill.hasMany(AnprEntry, { foreignKey: 'ewayBillId' });
AnprEntry.belongsTo(EWayBill, { foreignKey: 'ewayBillId' });

async function syncDatabase(options = { alter: true }) {
  await sequelize.authenticate();
  await sequelize.sync(options);
}

module.exports = {
  sequelize,
  syncDatabase,
  Taxpayer,
  Return,
  EWayBill,
  AnprEntry,
  RiskScore,
};
