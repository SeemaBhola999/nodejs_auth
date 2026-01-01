const jwt = require('jsonwebtoken');
const constants = require('../config/constants');
const cryptoLib = require('cryptlib');
const conn = require('../config/database');
const { t } = require('localizify');
const middleware = require('./common');

var shakey = cryptoLib.getHashSha256(process.env.KEY, 32);

var bypassMethod = new Array('signin', 'signup', 'verifie', 'forgotpassword','checkpassword', 'setpassword');

const authMiddleware = {
    // Verify Token
    verifyToken(req, res, next) {
        var token = (req.headers['token'] != undefined && req.headers['token'] != "") ? req.headers['token'] : ''
       
        var pathdata = req.path.split('/')
             
        if (pathdata.length > 4 && bypassMethod.indexOf(pathdata[4]) === -1) 
        {
            if (token != '') {
         
                try {
                    var dec_token = cryptoLib.decrypt(token, shakey, process.env.IV);
                    conn.query(`SELECT * FROM tbl_user_device WHERE token = ?`, [dec_token], (error, response) => {
                        if (!error && response && response.length > 0) {
                            req.user_id = response[0].user_id;
                            next();
                        } else {
                            var response_data = {
                                code: constants.OPERATION_FAILED,
                                message: t("Invalid token"),
                            }
                            middleware.encryption(response_data, function (response) {
                                res.status(401);
                                res.send(response);
                            });
                        }
                    })
                } catch (e) {
                    var response_data = {
                        code: constants.OPERATION_FAILED,
                        message: t("Invalid token format"),
                    }
                    middleware.encryption(response_data, function (response) {
                        res.status(401);
                        res.send(response);
                    });
                }
            } else {
                var response_data = {
                    code: constants.OPERATION_FAILED,
                    message: t("Token required"),
                }
                middleware.encryption(response_data, function (response) {
                    res.status(401);
                    res.send(response);
                });
            }


        } else {

            next()
        }

    },

    // Verify User Type
    verifyUserType: (allowedTypes) => {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    code: constants.OPERATION_FAILED,
                    message: 'Authentication required'
                });
            }

            if (!allowedTypes.includes(req.user.userType)) {
                return res.status(403).json({
                    code: constants.OPERATION_FAILED,
                    message: 'Access denied'
                });
            }

            next();
        };
    },

    // Optional auth - doesn't fail if no token
    optionalAuth: (req, res, next) => {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            
            if (token) {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
                req.user = decoded;
            }
            
            next();
        } catch (error) {
            // Continue without auth
            next();
        }
    }
};

module.exports = authMiddleware;