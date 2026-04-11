const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const auth = require('../middleware/auth'); // Admin check karne ke liye
const { uploadGeneral } = require('../config/cloudinary'); // Aapka Cloudinary uploader

// 1. Saari photos dekhne ke liye (Website ki Gallery ke liye - Bina password ke)
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }); // Nayi photo sabse upar
    res.json(projects);
  } catch (err) { 
    res.status(500).json({ message: 'Error fetching projects', err }); 
  }
});

// 2. Nayi photo upload karne ke liye (Sirf Admin ke liye)
router.post('/upload', auth, uploadGeneral.single('image'), async (req, res) => {
  try {
    const newProject = new Project({
      title: req.body.title || 'Our Work',
      imageUrl: req.file.path // Cloudinary jo link dega wo save hoga
    });
    await newProject.save();
    res.json({ message: 'Photo Upload Ho Gayi!', project: newProject });
  } catch (err) { 
    res.status(500).json({ message: 'Upload fail ho gaya', err }); 
  }
});

// 3. Photo delete karne ke liye (Sirf Admin ke liye)
router.delete('/:id', auth, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Photo Delete ho gayi!' });
  } catch (err) {
    res.status(500).json({ message: 'Delete fail', err });
  }
});

module.exports = router;