<?php 
 Echo "<html>";
Echo
"<title>About us - Redeemo</title>";

$mysqli = new mysqli("localhost","root","","redeemo_app");

// Check connection
if ($mysqli -> connect_errno) {
  echo "Failed to connect to MySQL: " . $mysqli -> connect_error;
  exit();
} 
      //fetch plan 
      $qry_plan = "SELECT content FROM tbl_page WHERE name ='about_us' ";
      $db_result = $mysqli -> query($qry_plan) -> fetch_assoc();

// Print auto-generated id
echo $db_result['content'];

$mysqli -> close();
?> 