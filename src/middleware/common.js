const Validator = require('Validator'); //-------for validation
const mailer = require('nodemailer'); //-------for email
const constant = require('../config/constants'); //-------for constants
const conn = require('../config/database'); //-------for database

var en = require('../../language/en'); //-------for english language
const { default: localizify } = require('localizify');  //-------for language
const { t } = require('localizify');      //--------------translate 
var cryptoLib = require('cryptlib');     //---------encryption / decryption
var shakey = cryptoLib.getHashSha256(process.env.KEY, 32);
var bypassMethod=new Array('signin','signup','sendotp','verifyotp','forgotpassword','setpassword')
var middleware = {
    //--------------------------check validation----------------
    checkValidation: function (res, req, rules, message) {
        var v = Validator.make(req, rules, message)
        if (v.fails()) {
            const errors = v.getErrors();

            var error = "";
            for (var key in errors) {
                error = errors[key][0];
                break;
            }
            response_data = {
                code: "0",
                message: error
            }
            middleware.encryption(response_data, function (response) {
                res.status(200);
                res.send(response);
            })
            return false;
        }
        else {
            return true;
        }
    },
    //-----------------------------response------------------------
    sendresponse: function (res, request, code, message, data) {
        middleware.getMessage(request.lang, message, function (translated_message) {
           
            if (data == null) {
                response_data = {
                    code: code,
                    message: translated_message,
                    data: data
                }
                middleware.encryption(response_data, function (response) {
                    res.status(200);
                    res.send(response);
                })
            }
            else {  
                response_data = {
                    code: code,
                    message: translated_message,
                    data: data
                }
                middleware.encryption(response_data, function (response) {
                    res.status(200);
                    res.send(response);
                })
            }
        })
    },
    //----------------------------get message---------------------
    getMessage: function (language, message, callback) {
         console.log(message.keyword);
         localizify
             .add('en', en)
             .add('ar', ar)
             .add('hi', hi)
             .setLocale(language);
         callback(t(message.keyword, message.content));
    },
     //------------------------language---------------------------
    extractHeaderLanguage: function (request, res, callback) {
         var headerlang = (request.headers['accept-language'] != undefined && request.headers['accept-language'] != "") ? request.headers['accept-language'] : 'en';
         request.lang = headerlang;
         request.language = (headerlang == 'en') ? en : ar ;
         callback();
    },
     //---------------------decryption-----------------------------
    decryption: function (encrypted_text, callback) {
        
         if (encrypted_text != undefined && Object.keys(encrypted_text).length !== 0) {
             try {
                 var request = JSON.parse(cryptoLib.decrypt(encrypted_text, shakey, process.env.IV));
                 //var request=encrypted_text;
                 callback(request)
             }
             catch (error) {
                 callback({})
                 console.log("err--->",error);
             }
         }
         else {
             callback({})
         }
    },
     //----------------------encryption----------------------------
    encryption: function (response_data, callback) {
         var response = cryptoLib.encrypt(JSON.stringify(response_data), shakey, process.env.IV);
         callback(response);
    },
    //----------------------validate api key-----------------------
    validatApiKey:function(req,res,callback)
    {
         var api_key=(req.headers['api-key']!=undefined && req.headers['api-key']!="")?req.headers['api-key']:'';
         try
         {
           // console.log(api_key,);
            var dec_apikey=cryptoLib.decrypt(api_key,shakey, process.env.IV);
            if(dec_apikey!='' && dec_apikey==process.env.API_KEY)
             {
                callback()
             }
             else
             {
                response_data = {
                    code: '0',
                    message: t("header_key_value_incorrect")
                }
                middleware.encryption(response_data, function (response) {
                    res.status(401);
                    res.send(response);
                })  
             }
         }
         catch(error)
         {
            response_data = {
                code: '0',
                message: t("header_key_value_incorrect")
            }
            middleware.encryption(response_data, function (response) {
                res.status(401);
                res.send(response);
            })   
         }
    },
    //-----------------------genreate token ------------------------
    generateToken()
    {
       var randtoken=require('rand-token').generator();
       var user_token = randtoken.generate(64, "0123456789abcdefghijklnmopqrstuvwxyz");
       return user_token;
    },
    //-----------------------check user token-----------------------
    checkUserToken:function(deviceinfo,callback)
    {       
             var user_id=deviceinfo.user_id;
             var user='select * from tbl_user_device where user_id=?';
             conn.query(user,[user_id],function(error,result){
               
                if(!error && result.length>0)
                {
                    var update_token='update tbl_user_device set ? where user_id=?'
                    conn.query(update_token,[deviceinfo,user_id],function(error,response){
                            callback(response);
                    })
                }
                else
                {
                    var insert_token='insert into tbl_user_device set ?';
                    conn.query(insert_token,[deviceinfo,user_id],function(error,response)
                    { 
                           callback(response);
                    })
                }
             })
    },
   //--------------------token validation----------------------------
    validatHeaderToken(req, res, callback) {
        var token = (req.headers['token'] != undefined && req.headers['token'] != "") ? req.headers['token'] : ''
        var pathdata = req.path.split('/')
        
        if (bypassMethod.indexOf(pathdata[4]) === -1) 
        {
            if (token != '') {
                var dec_token = cryptoLib.decrypt(token,shakey, process.env.IV);
                var selecttoekn=`SELECT token,user_id,device_name,device_type,device_token,os_version,app_version FROM tbl_user_device WHERE token= '${dec_token}'`
                conn.query(selecttoekn,function(error, response){
                    if (response!='') {
                        if (!error && response != undefined) {     
                            req.user_id=response[0].user_id;
                            callback()
                        }
                        else
                        {
                            response_data = {
                                code: constant.OPRETION_FAILD,
                                message: t('header_authorization_token_error'),
                            }
                            middleware.encryption(response_data, function (response) {
                                res.status(401);
                                res.send(response);
                            });
                        }
                    }
                    else
                    {
                        response_data = {
                            code: constant.OPRETION_FAILD,
                            message: t('header_authorization_token_error'),
                        }
                        middleware.encryption(response_data, function (response) {
                            res.status(401);
                            res.send(response);
                        });
                    }
                    
                })
            } else {
                response_data = {
                    code: constant.OPRETION_FAILD,
                    message: t("header_authorization_token_error"),
                }
                middleware.encryption(response_data, function (response) {
                    res.status(401);
                    res.send(response);
                });
            }
        } else {

            callback()
        }
    },
    //------------------generate otp code---------------------------------
    generatecode()
    {
        var randomotp = Math.floor(1000 + Math.random() * 9000);
        return randomotp;
    },
    //-----------------email validation-----------------------------------
    validatEmail(email)
    {
        var re=/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email)
    },
    //-----------------send email-----------------------------------------
    send_email: function (subject, to_email, message, callback) {
        var transporter = require('nodemailer').createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user:process.env.EMAIL_ID,
                pass:process.env.EMAIL_PASSWORD
            }
        });
        
        var mailOptions = {
            from: process.env.EMAIL_ID,
            to: to_email,
            subject: subject,
            html: message
        };
       // console.log("========",mailOptions);
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                callback(false);
            } else {
                callback(true);
            }
        });
    },
    //---------------------------device details-----------------------------------
    getDeviceDetails: function (request,callback) {
        var userdata = 'SELECT id,user_id,token,device_token FROM tbl_user_device WHERE user_id=?'
        conn.query(userdata, [request.user_id], function (err, devicedetails) {
            if (!err && devicedetails.length > 0) {
                callback(constant.SUCCESS, { keyword: 'rest_keywords_success', content: {} }, devicedetails)
            }
            else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} },null)
            }
        })
    },
    //-----------------------------send otp-----------------------------------
    sentOtp:function(request,callback)
    {
        if(request.emailphone)
        {
            callback(true)
        }
        else
        {
            callback(false)
        }
    }
    
}

module.exports = middleware;
