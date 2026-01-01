var con = require('../../../confiig/database');
var constant = require('../../../confiig/constant');

var API = {

    /**
     * Function to get api users list
     * 04-06-2021
     * @param {Function} callback 
     */
    apiuserList: function (callback) {

        con.query(`SELECT u.id,u.username,u.full_name,u.country_code,u.phone_number,u.email,u.dob,concat('" ${constant.base_url + constant.profile_image}"',profile_image)as image,u.password,u.bio,u.is_online,DATE_FORMAT(u.last_login,"%M %d %Y")AS last_login,DATE_FORMAT(u.created_at,"%M %d %Y")AS created_at,IFNULL(ud.device_token,'') as device_token,IFNULL(ud.device_type,'') as device_type,IFNULL(ud.token,'') as token FROM tbl_user u LEFT JOIN tbl_user_device as ud ON u.id = ud.user_id WHERE u.is_active='1' AND u.is_deleted='0' order by u.created_at desc`, function (err, result, fields) {
            if (!err) {
                callback(result);
            } else {
                callback(null, err);
            }
        });
    },
}

module.exports = API;