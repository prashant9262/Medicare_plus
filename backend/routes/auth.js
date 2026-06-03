const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const Doctor = require('../modal/Doctor')
const Patient = require('../modal/Patient')
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const mongoose = require('mongoose');

const router = express.Router();

const isGoogleOAuthConfigured =
  Boolean(process.env.GOOGLE_CLIENT_ID) &&
  Boolean(process.env.GOOGLE_CLIENT_SECRET) &&
  Boolean(process.env.GOOGLE_CALLBACK_URL);

const ensureGoogleOAuthConfigured = (req, res, next) => {
  if (!isGoogleOAuthConfigured) {
    return res.status(503).json({
      success: false,
      message:
        "Google OAuth is not configured on the server. Please set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL.",
      errors: [],
    });
  }
  return next();
};

const ensureDatabaseConnected = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        "Database is not connected. Start MongoDB and set MONGO_URI in backend/.env, then retry.",
      errors: [],
    });
  }
  return next();
};


const signToken = (id,type) => 
    jwt.sign({id,type}, process.env.JWT_SECRET, {expiresIn: '7d'});

router.get('/google/status', (req, res) => {
    return res.ok(
        { enabled: isGoogleOAuthConfigured },
        isGoogleOAuthConfigured ? 'Google OAuth enabled' : 'Google OAuth not configured'
    );
});


router.post('/doctor/register',
    ensureDatabaseConnected,
    [
        body('name').notEmpty(),
        body('email').isEmail(),
        body('password').isLength({min:6}),
    ],
    validate,
    async (req,res) => {
        try {
            const exists = await Doctor.findOne({email: req.body.email});
            if(exists) return res.badRequest("Doctor alredy exists");
            const hashed = await bcrypt.hash(req.body.password,12);
            const doc = await Doctor.create({...req.body, password:hashed});
            const token = signToken(doc._id, 'doctor');
            res.created({token, user: {id:doc._id, type:'doctor'}},'Doctor registered')
        } catch (error) {
            res.serverError('Registration failed', [error.message])
        }
    }
 )


 router.post('/doctor/login',
    ensureDatabaseConnected,
    [
        body('email').isEmail(),
        body('password').isLength({min:6}),
    ],
    validate,
    async (req,res) => {
        try {
            const doc = await Doctor.findOne({email: req.body.email});
            if(!doc ||  !doc.password) return res.unauthorized("Invalid credentials");
            const match = await bcrypt.compare(req.body.password, doc.password);
            if(!match ) return res.unauthorized("Invalid credentials");
            const token = signToken(doc._id, 'doctor');
            res.created({token, user: {id:doc._id, type:'doctor'}},'Login successful')
        } catch (error) {
            res.serverError('Login failed', [error.message])
        }
    }
 )


 router.post('/patient/register',
    ensureDatabaseConnected,
    [
        body('name').notEmpty(),
        body('email').isEmail(),
        body('password').isLength({min:6}),
    ],
    validate,
    async (req,res) => {
        try {
            const exists = await Patient.findOne({email: req.body.email});
            if(exists) return res.badRequest("Patient alredy exists");
            const hashed = await bcrypt.hash(req.body.password,12);
            const patient = await Patient.create({...req.body, password:hashed});
            const token = signToken(patient._id, 'patient');
            res.created({token, user: {id:patient._id, type:'patient'}},'Patient registered')
        } catch (error) {
            res.serverError('Registration failed', [error.message])
        }
    }
 )


 router.post('/patient/login',
    ensureDatabaseConnected,
    [
        body('email').isEmail(),
        body('password').isLength({min:6}),
    ],
    validate,
    async (req,res) => {
        try {
            const patient = await Patient.findOne({email: req.body.email});
            if(!patient ||  !patient.password) return res.unauthorized("Invalid credentials");
            const match = await bcrypt.compare(req.body.password, patient.password);
            if(!match ) return res.unauthorized("Invalid credentials");
            const token = signToken(patient._id, 'patient');
            res.created({token, user: {id:patient._id, type:'patient'}},'Login successful')
        } catch (error) {
            res.serverError('Login failed', [error.message])
        }
    }
 )



 //Google Outh Start form here


router.get('/google', ensureGoogleOAuthConfigured, (req,res,next) => {
    const userType = req.query.type || 'patient';

    passport.authenticate('google', {
        scope:['profile', 'email'],
        state:userType,
        prompt:'select_account'
    })(req,res,next)
 })



router.get('/google/callback', 
    ensureGoogleOAuthConfigured,
    passport.authenticate('google', {
        session:false,
        failureRedirect: "/auth/failure"
    }),

    async(req,res) => {
        try {
             const {user,type} = req.user;
             const token = signToken(user._id,type);


             //Redirect to frontend with token
             const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
             const redirectUrl = `${frontendUrl}/auth/success?token=${token}&type=${type}&user=${encodeURIComponent(JSON.stringify({
                id: user._id,
                name: user.name,
                email:user.email,
                profileImage: user.profileImage,
             }))}`;

             res.redirect(redirectUrl)
        } catch (error) {
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.redirect(`${frontendUrl}/auth/error?message=${encodeURIComponent(error.message)}`)
        }
    }
 )


 //Auth failure
 router.get('/failure', (req,res) => res.badRequest('Google authentication Failed'))


 module.exports = router;