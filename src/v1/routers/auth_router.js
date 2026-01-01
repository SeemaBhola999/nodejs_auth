const express = require('express');
const router = express.Router();
var authController = require('../controllers/auth/authController');
var middleware = require('../../middleware/common'); //-------for middleware

//---------------------------------signup api--------------------------
router.post('/signup', function (req, res) {
    middleware.decryption(req.body, function (request) {
        var rules = {
            login_type: 'required|in:s,g,f',
            social_id: 'required_if:login_type,f,g',
            email: 'required',
            country_code:'required_if:login_type,s',
            phone_number:'required_if:login_type,s',
            password: 'required_if:login_type,s',           
            device_name:'required',
            device_token:'required',
            device_type:'required|in:a,i,w',
            os_version:'required',
            app_version:'required'
        }
        var message = {
            required: req.language.required,
            email: req.language.email
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            authController.signUp(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})

//----------------------------forgot password--------------------------
router.post('/forgotpassword', function (req, res) {
    middleware.decryption(req.body, function (request) {
        var rules = {
            emailphone: 'required'
        }
        var message = {
            required: req.language.required
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            authController.forgotPassword(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})
//----------------------------verify otp--------------------------------
router.post('/verifyotp', function (req, res) {
    middleware.decryption(req.body, function (request) {
        var rules = {
            emailphone:'required',
            otp: 'required',
        }
        var message = {
            required: req.language.required,
        }
        console.log(request);
        if (middleware.checkValidation(res, request, rules, message)) {
            authController.otpVerify(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})
//-------------------------set password--------------------------------
router.post('/setpassword',function(req,res){
    middleware.decryption(req.body, function (request) {
        var rules = {
            emailphone:'required',
            password: 'required'
        }
        var message = {
            required: req.language.required
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            authController.setPassword(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})
//-------------------------signin api----------------------------------
router.post('/signin', function (req, res) {
    middleware.decryption(req.body, function (request) {
        var rules = {
            login_type: 'required|in:s,g,f,a',
            emailphone: 'required_if:login_type,s',
            password: 'required_if:login_type,s',
            social_id: 'required_if:login_type,f,g,a',
            device_name: 'required',
            device_token: 'required',
            device_type: 'required',
            os_version: 'required',
            app_version: 'required'
        }
        var message = {
            required: req.language.required,
            email: req.language.email
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            authController.signIn(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})
//-----------------------view user profile----------------------------
router.post('/userDetails', function (req, res) {
    middleware.decryption(req.body, function (request) {
        //console.log(req);
        request.user_id = req.user_id
        console.log(req.user_id);
        authController.getUserDetails(request, function (code, message, data) {
            middleware.sendresponse(res, req, code, message, data);
        });
    })
})
//------------------------update password-----------------------------
router.post('/updateProfile', function (req, res) {
    middleware.decryption(req.body, function (request) {
        request.user_id = req.user_id;
        var rules = {
            full_name: '',
            profile_image:'',
            bio:'',
        }
        var message = {
            required: req.language.required
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            request.user_id=req.user_id
            authController.updateProfile(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})
//------------------------change password------------------------------
router.post('/changepassword', function (req, res) {
    middleware.decryption(req.body, function (request) {
        var rules = {
            new_password: 'required',
            old_password: 'required'
        }
        var message = {
            required: req.language.required,
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            console.log(request);
            request.user_id = req.user_id
            authController.changePassword(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
    })
})
//------------------------logout----------------------------------------
router.post('/logoutuser', function (req, res) {
    middleware.decryption(req.body, function (request) {
        request.user_id = req.user_id
        authController.logoutUser(request, function (code, message, data) {
            middleware.sendresponse(res, req, code, message, data);
        });
    })
})
//------------------------delete user account----------------------------------------
router.post('/deleteuser', function (req, res) {
    middleware.decryption(req.body, function (request) {
        request.user_id = req.user_id
        authController.deleteUser(request, function (code, message, data) {
            middleware.sendresponse(res, req, code, message, data);
        });
    })
})

module.exports = router