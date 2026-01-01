const express = require('express');
const router = express.Router();
const authController = require('../src/v1/controllers/auth/authController');
const middleware = require('../src/middleware/common');
const { body, validationResult } = require('express-validator');
const { email } = require('../language/en');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            code: "0",
            message: errors.array()[0].msg,
            errors: errors.array()
        });
    }
    next();
};

// User Authentication Routes
router.post('/signup', function (req, res) {
    console.log(req);
    middleware.decryption(req.body, function (request) {
        console.log("signup---->",request);
        var rules = {
            login_type: 'required|in:s,g,f,t',
            email: 'required',
            country_code:'required_if:login_type,s',
            number: 'required_if:login_type,s',
            password: 'required_if:login_type,s',
            social_id: 'required_if:login_type,f,g,t',
            device_name:'required',
            device_token:'required',
            device_type:'required',
            os_version:'required',
            app_version:'required'
        }
        var message = {
            required:req.language.required,
            number:req.language.number   
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            // request.lang=req.lang
            authController.signup(request,function (code, message, data) {
                middleware.sendresponse(res,req, code, message, data);
            });
        }
        else {
            console.log("fail");
        }
    })
});
//------------------------signin api-------------------------------
router.post('/signin', function (req, res) {
  
    middleware.decryption(req.body, function (request) {   
        var rules = {
            login_type: 'required|in:s,g,f,t',
            username: 'required',
            password: 'required_if:login_type,s',
            social_id: 'required_if:login_type,f,g,t',
            device_name:'required',
            device_token:'required',
            device_type:'required',
            os_version:'required',
            app_version:'required'
        }
        var message = {
            required: req.language.required
        }
        if (middleware.checkValidation(res, request, rules, message)) {
            authController.singin(request, function (code, message, data) {
                middleware.sendresponse(res, req, code, message, data);
            });
        }
      
    })
})
//-------------------number verifie--------------------
router.post('/verify',function(req,res){

})
//---------------------userdata------------------------
router.post('/userdata',function(req,res){
      
})

module.exports = router;