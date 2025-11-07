const router = require("express").Router();
const Product = require("../models/Product");
const auth = require("../middleware/auth");

// Create product
router.post("/", auth, async (req, res) => {
    try {
        const { name, description, price } = req.body;
        const newProduct = new Product({ name, description, price, user: req.user.id });
        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Get all products (public)
router.get("/", async (req, res) => {
    try {
        const products = await Product.find().populate("user", "username");
        res.json(products);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Update product (user’s own)
router.put("/:id", auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: "Product not found" });
        if (product.user.toString() !== req.user.id) return res.status(401).json({ msg: "Not authorized" });

        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedProduct);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Delete product (user’s own)
router.delete("/:id", auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: "Product not found" });
        if (product.user.toString() !== req.user.id) return res.status(401).json({ msg: "Not authorized" });

        await product.deleteOne();
        res.json({ msg: "Product deleted" });
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;
