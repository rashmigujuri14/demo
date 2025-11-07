const Product = require('../models/Product');

// Add Product
const addProduct = async (req, res) => {
  const { title, description, price } = req.body;
  try {
    const newProduct = new Product({ title, description, price, owner: req.userId });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Get all Products (public)
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('owner', 'username email');
    res.json(products);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Update Product
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { title, description, price } = req.body;
  try {
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    if (product.owner.toString() !== req.userId) return res.status(403).json({ msg: 'Not authorized' });

    product.title = title || product.title;
    product.description = description || product.description;
    product.price = price || product.price;

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Delete Product
const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    if (product.owner.toString() !== req.userId) return res.status(403).json({ msg: 'Not authorized' });

    await product.remove();
    res.json({ msg: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

module.exports = { addProduct, getProducts, updateProduct, deleteProduct };
