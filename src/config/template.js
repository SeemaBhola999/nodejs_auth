var GLOBALS = require('./constants');
//const IMGCONST = require('./imgconst');
var exports=module.exports={};

// Verify Email mail template - Done
exports.verifyEmail = function(code,result,callback)
{
    const template = `<h1>Hello ! Dear....</h1>
    <p>One Time password for verify your email:-${code}</p> <p>From App</p>`;
    callback(template);
}

// Verify Email mail template - Done
exports.emailVerifiedSuccess = function(result,callback)
{
    const template = ``;
    callback(template);
}

// forgot password mail template - Done
exports.forgot_password = function(otp,callback)
{
    const template = `<h1>Hello</h1>
      <p>Reset your password.</p>
      <p>one time password for forgot password=${otp}</p>`;
    callback(template);
}