const conn = require('../../../config/database');
var common = require('../../../middleware/common');
const constant = require('../../../config/constants');

var cryptoLib = require('cryptlib');
var shakey = cryptoLib.getHashSha256(process.env.KEY, 32);
var emailTemplate = require('../../../config/template');
const { isErrored } = require('nodemailer/lib/xoauth2');

var auth = {
    signUp: function (request, callback) {
        auth.checkNumber(request, function (isUsed) {
            if (isUsed) {
                callback(constant.BAD_REQUEST, { keyword: 'rest_keywords_unique_number_error', content: {} }, {})
            }
            else {
                auth.checkEmail(request, function (isUsed) {
                    if (isUsed) {
                        callback(constant.BAD_REQUEST, { keyword: 'rest_keywords_unique_email_error', content: {} }, {})
                    }
                    else {
                        auth.checkSocialId(request, function (isUsed) {
                            if (isUsed) {
                                callback(constant.BAD_REQUEST, { keyword: 'rest_keywords_unique_SocialId_error', content: {} }, {})
                            } else {
                                var password = ''
                                if (request.login_type == 's') {
                                    common.encryption(request.password, function (response) {
                                        password = response
                                    })
                                }
                                else {
                                    password = ''
                                }
                                var signup = {
                                    login_type: request.login_type,
                                    email: request.email,
                                    country_code: request.country_code || '',
                                    phone_number: request.phone_number || '',
                                    password: (request.login_type == 's') ? password : '',
                                    social_id: (request.login_type != 's') ? request.social_id : '',
                                    full_name: request.full_name || '',
                                }
                                conn.query(`insert into tbl_user set ?`, [signup], function (err, newdata) {
                                    if (!err) {
                                        var device_data = {
                                            user_id: newdata.insertId,
                                            ...(request.device_name != undefined) && { "device_name": request.device_name },
                                            device_token: request.device_token,
                                            device_type: request.device_type,
                                            ...(request.os_version != undefined) && { "os_version": request.os_version },
                                            ...(request.app_version != undefined) && { "app_version": request.app_version },
                                            token: common.generateToken()
                                        }
                                        common.checkUserToken(device_data, function (response) {
                                            if (response != null) {
                                                var today = new Date();
                                                updatedata = {
                                                    is_online: '1',
                                                    last_login: today,
                                                }
                                                request.user_id = newdata.insertId
                                                auth.updateUser(updatedata, request, function (updateddata) {
                                                    if (updateddata != null) {
                                                        auth.getUserDetails(request, function (code, message, userdetails) {
                                                            if (userdetails) {
                                                                callback(constant.SUCCESS, { keyword: 'rest_keywords_user_signup_success', content: {} }, userdetails)
                                                            } else {
                                                                callback(constant.BAD_REQUEST, { keyword: 'rest_keyword_no_data', content: {} }, null);
                                                            }
                                                        })
                                                   
                                                    } else {
                                                        callback(constant.BAD_REQUEST, { keyword: 'rest_keywords_something_went_wrong', content: {} }, null);
                                                    }
                                                })
                                            }
                                            else {
                                                callback(constant.BAD_REQUEST, { keyword: 'rest_keywords_something_went_wrong', content: {} }, null);
                                            }
                                        })
                                    }
                                    else {
                                        callback(constant.BAD_REQUEST, { keyword: 'rest_keywords_something_went_wrong', content: {} }, null);
                                    }
                                })
                            }
                        })
                    }
                })
            }
        })
    },
    //--------------------------check number------------------------------------
    checkNumber: function (request, callback) {
        conn.query(`select id,contry_code,phone_number from tbl_user where country_code=${request.coutry_code} and phone_number=${request.phone_number} AND is_active=1 AND is_deleted=0`, function (err, result) {
            if (!err && result.length > 0) {
                callback(true);
            }
            else {
                callback(false);
            }
        })
    },
    //------------------------check Email id------------------------------------
    checkEmail: function (request, callback) {
        conn.query('select id,id_email from tbl_user where email=? AND is_active=1 AND is_deleted=0', [request.email], function (err, result) {
            if (!err && result.length > 0) {
                callback(true);
            }
            else {
                callback(false);
            }
        })
    },
  //------------------------check social id------------------------------------
    checkSocialId: function (request, callback) {
        conn.query('select id,social_id from tbl_user where social_id=? AND is_active=1 AND is_deleted=0', [request.social_id], function (err, result) {
            console.log(this.sql);
            if (!err && result.length > 0) {
                callback(true);
            }
            else {
                callback(false);
            }
        })
    },
    //---------------------------update user flag is_online/last login------------------------------
    updateUser: function (updatedata, request, callback) {
        conn.query(`UPDATE tbl_user SET ? WHERE is_active=1 and is_deleted=0 and id='${request.user_id}' `, [updatedata], function (err, updateddata) {
            if (!err) {
                callback(true)
            }
            else {
                callback(false)
            }
        })
    },
    //---------------------------forgot password-------------------------------
    forgotPassword: function (request, callback) {
        var is_email = common.validatEmail(request.emailphone);
        var field = 'email';

        if (!is_email) {
            field = 'phone_number';
        }
        var otp = common.generatecode();
        conn.query(`select id as user_id,email,phone_number,login_type FROM tbl_user WHERE ${field}=? and login_type='s' and is_active=1 and is_deleted=0`, [request.emailphone], function (err, data) {
            if (!err && data.length > 0) {
                if (field == 'email') {
                    emailTemplate.forgot_password(otp, function (forgotTemplate) {
                        common.send_email("Forgot Password otp", request.emailphone, forgotTemplate, function (isSend) {
                            if (isSend) {
                                var today = new Date();
                                updatedata = {
                                    otp: otp,
                                    forgot_password: today,
                                }
                                auth.updateUser(updatedata, data[0], function (isUpdated) {
                                    if (isUpdated) {
                                        callback(constant.SUCCESS, { keyword: 'rest_keywords_success', content: {} }, true);
                                    } else {
                                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_data_update_fail', content: {} }, false);
                                    }
                                })
                            } else {
                                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_failed_to_send_email', content: {} }, false);
                            }
                        });
                    });
                } else {
                    common.sentOtp(request, function (isSend) {
                        if (isSend) {
                            var today = new Date();
                            updatedata = {
                                otp: otp,
                                forgot_password: today
                            }
                            auth.updateUser(updatedata, data[0], function (isUpdated) {
                                if (isUpdated) {
                                    callback(constant.SUCCESS, { keyword: 'rest_keywords_success', content: {} }, true);
                                } else {
                                    callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_data_update_fail', content: {} }, false);
                                }
                            })
                        } else {
                            callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_failed_to_send_number', content: {} }, false);
                        }
                    })
                }
            } else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_social_user_cannot_reset_password', content: {} }, null);
            }
        })
    },
    //-------------------------verify otp--------------------------------------
    otpVerify: function (request, callback) {
        var is_email = common.validatEmail(request.emailphone);
        var field = 'email';
        if (!is_email) {
            field = 'phone_number';
        }
        conn.query(`select id as user_id,country_code,phone_number,email,otp,login_type from tbl_user where ${field}=? and login_type='s' and is_active=1 and is_deleted=0`, [request.emailphone], function (err, userdata) {
            if (!err && userdata.length > 0) {
                if (request.otp == userdata[0].otp) {
                    updatedata = {
                        otp: '0',
                        otp_verified: '1',
                    }
                    auth.updateUser(updatedata, userdata[0], function (isUpdated) {
                        if (isUpdated) {
                            callback(constant.SUCCESS, { keyword: 'rest_keywords_verify_code_succes', content: {} }, true);
                        } else {
                            callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_data_update_fail', content: {} }, false);
                        }
                    })
                } else {
                    callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_otp_incorrect', content: {} }, null);
                }
            } else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_social_user_cannot_verify_otp', content: {} }, null);
            }
        })
    },
    //-------------------------set password-----------------------------------
    setPassword: function (request, callback) {
        var password = '';
        common.encryption(request.password, function (response) {
            password = response
        })
        var is_email = common.validatEmail(request.emailphone);
        var field = 'email';

        if (!is_email) {
            field = 'phone_number';
        }
        conn.query(`UPDATE tbl_user SET password=? WHERE ${field}=? AND login_type='s'`, [password, request.emailphone], function (err, result) {
            if (!err && result.affectedRows > 0) {
                callback(constant.SUCCESS, { keyword: 'rest_keyword_password_set', content: {} }, {});
            } else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_social_user_cannot_set_password', content: {} }, null);
            }
        })
    },
    //---------------------------user details---------------------------------
    getUserDetails: function (request, callback) {
        conn.query(`SELECT id,full_name,country_code,phone_number,email,concat('" ${constant.S3_BASE_URL + constant.PROFILE_IMAGE}"',profile_image)as image FROM tbl_user WHERE is_active=1 and is_deleted=0 AND id=${request.user_id}`, function (err, userdetails) {
            if (!err && userdetails.length > 0) {
                common.getDeviceDetails(request, function (code, message, devicedetails) {
                    if (devicedetails != null) {
                        callback(constant.SUCCESS, { keyword: 'rest_keywords_success', content: {} }, { userdetails: userdetails, devicedetails: devicedetails });
                    }
                    else {
                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} }, null)
                    }
                })
            }
            else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} }, null)
            }
        })
    },
    //--------------------------sigin----------------------------------------
    signIn: function (request, callback) {
        if (request.emailphone) {
            var is_email = common.validatEmail(request.emailphone);
            var country_code='';
            var field = 'email';

            if (!is_email) {
                field = 'phone_number';
            }
            selectdata = `SELECT id as user_id,email,country_code,phone_number,password,verified FROM tbl_user WHERE ${field}='${request.emailphone}' and (is_active=1 and is_deleted=0)`
            conn.query(selectdata, function (err, userdata) {
                var password = '';
                common.encryption(request.password, function (response) {
                    password = response
                })
                if (userdata[0].verified == '1') {
                    if (!err && userdata.length > 0 && userdata[0].password == password) {
                        var deviceinfo = {
                            user_id: userdata[0].user_id,
                            device_name: request.device_name,
                            device_token: request.device_token,
                            device_type: request.device_type,
                            os_version: request.os_version,
                            app_version: request.app_version,
                            token: common.generateToken()
                        }
                        common.checkUserToken(deviceinfo, function (response) {
                            if (response == "") {
                                callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_dataheader_authorization_token_error', content: {} }, {});
                            }
                            else {
                                auth.updateUser(userdata[0], function (updateddata) {
                                    if (updateddata != null) {
                                        auth.checkSteps(userdata[0], function (code, message, isDone) {
                                            if (isDone) {
                                                auth.getUserDetails(userdata[0], function (code, message, userdetails) {
                                                    if (userdetails != null) {
                                                        callback(constant.SUCCESS, { keyword: 'rest_keywords_user_login_success', content: {} }, userdetails);
                                                    }
                                                    else {
                                                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} }, null);
                                                    }
                                                })
                                            }
                                            else {
                                                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, message);
                                            }
                                        })
                                    }
                                    else {
                                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, false);
                                    }
                                })
                            }
                        })
                    }
                    else {
                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_password_wrong', content: {} }, {});
                    }
                }
                else {
                    callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_verify_Phone_number', content: {} }, null);
                }
            })
        }
        else {
            conn.query(`select id as user_id,social_id,steps from tbl_user where is_active=1 and is_deleted=0 and social_id='${request.social_id}'`, function (err, userdata) {
                if (!err && userdata.length > 0) {
                    auth.updateUser(userdata[0], function (updateddata) {
                        if (updateddata != null) {
                            auth.checkSteps(userdata[0], function (code, message, isDone) {
                                if (isDone) {
                                    auth.getUserDetails(userdata[0], function (code, message, userdetails) {
                                        if (userdetails != null) {
                                            callback(constant.SUCCESS, { keyword: 'rest_keywords_user_login_success', content: {} }, userdetails);
                                        }
                                        else {
                                            callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} }, null);
                                        }
                                    })
                                } else {
                                    callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, message);
                                }
                            })
                        }
                        else {
                            callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} }, false);
                        }
                    })
                } else {
                    callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, false);
                }
            })
        }
    },
 
    //---------------------------- update Profile -------------------------------
    updateProfile: function (request, callback) {
        auth.checkUserame(request, function (isUsed) {
            if (isUsed) {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_unique_username_error', content: {} }, {})
            }
            else {
                var data = {
                    ...(request.profile_image != undefined) && { profile_image: request.profile_image },
                    ...(request.full_name != undefined) && { full_name: request.full_name },
                    ...(request.bio != undefined) && { bio: request.bio },
                }
                conn.query(`update tbl_user set ? where id=${request.user_id}`, [data], function (err, result) {
                    if (!err) {
                        auth.getUserDetails(request, function (code, message, userdetails) {
                            if (userdetails != null) {
                                callback(constant.SUCCESS, { keyword: 'rest_keywords_profile_update_success', content: {} }, userdetails);
                            }
                            else {
                                callback(constant.OPRETION_FAILD, { keyword: 'rest_keyword_no_data', content: {} }, null)
                            }
                        })
                    }
                    else {
                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_data_update_fail', content: {} }, null);
                    }
                })
            }
        })
    },
    //----------------------------change password---------------------------
    changePassword: function (request, callback) {
        var new_password = '';
        var old_password = '';
        common.encryption(request.new_password, function (response) {
            new_password = response
        })
        common.encryption(request.old_password, function (response) {
            old_password = response
        })
        var seletedata = `select id as user_id,password,login_type from tbl_user where is_active=1 and is_deleted=0 and id=? and login_type='s'`
        conn.query(seletedata, [request.user_id], function (err, result) {
            if (!err && result.length > 0) {
                if (old_password == result[0].password) {
                    if (new_password != result[0].password) {
                        updatedata = {
                            password: new_password
                        }
                        auth.updateUser(updatedata, result[0], function (updateddata) {
                            if (updateddata != null) {
                                callback(constant.SUCCESS, { keyword: 'rest_keywords_user_change_password_success', content: {} }, true)
                            } else {
                                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_data_update_fail', content: {} }, false);
                            }
                        })
                    } else {
                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_same_new_password', content: {} }, null)
                    }
                } else {
                    callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_user_old_password_incorrect', content: {} }, null)
                }
            } else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_social_user_cannot_change_password', content: {} }, null)
            }
        })
    },
    //------------------------------logout user account-----------------------------------
    logoutUser: function (request, callback) {
        conn.query(`UPDATE tbl_user SET is_online='0' WHERE (is_active=1 and is_deleted=0) and id=${request.user_id}`, function (err, result) {
            if (!err) {
                var token_delete = "DELETE FROM `tbl_user_device` WHERE user_id=?"
                conn.query(token_delete, [request.user_id], function (err, result) {
                    if (!err) {
                        callback(constant.SUCCESS, { keyword: 'rest_keywords_userlogout_success', content: {} }, true)
                    }
                })
            }
            else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, null)
            }
        })
    },
    //------------------------------delete account-------------------------------
    deleteUser: function (request, callback) {
        conn.query(`UPDATE tbl_user SET is_online=0,is_deleted='1',is_active=0 WHERE id=${request.user_id}`, function (err, result) {
            if (!err) {
                var token_delete = "DELETE FROM `tbl_user_device` WHERE user_id=?"
                conn.query(token_delete, [request.user_id], function (err, result) {
                    if (!err) {
                        callback(constant.SUCCESS, { keyword: 'rest_keywords_Delete_account', content: {} }, null)
                    }
                    else {
                        callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, null)
                    }
                })
            }
            else {
                callback(constant.OPRETION_FAILD, { keyword: 'rest_keywords_something_went_wrong', content: {} }, null)
            }
        })
    },
}
module.exports = auth







