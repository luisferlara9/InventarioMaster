import express from 'express';
import bcrypt from 'bcrypt';

const router = express.Router();

// Endpoint temporal para generar hash
router.post('/generate', async (req, res) => {
  try {
    const { password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    res.json({
      success: true,
      password: password,
      hash: hash
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
