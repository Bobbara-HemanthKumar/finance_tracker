const { Op } = require('sequelize');
const { Category } = require('../models');

exports.getAll = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { [Op.or]: [{ userId: req.user.id }, { isDefault: true }] },
      order: [['isDefault', 'DESC'], ['name', 'ASC']],
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const cat = await Category.create({ ...req.body, userId: req.user.id, isDefault: false });
    res.status(201).json(cat);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const cat = await Category.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!cat) return res.status(404).json({ error: 'Category not found or cannot edit default' });
    await cat.update(req.body);
    res.json(cat);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const cat = await Category.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!cat) return res.status(404).json({ error: 'Category not found or cannot delete default' });
    await cat.destroy();
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
