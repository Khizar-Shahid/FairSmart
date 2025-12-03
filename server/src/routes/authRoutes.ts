import { Router } from 'express';
import { login, signup, verifyOTP, resendOTP } from '../controllers/authController';

const router = Router();

router.post('/signup', signup);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);
router.post('/login', login);

export default router;

