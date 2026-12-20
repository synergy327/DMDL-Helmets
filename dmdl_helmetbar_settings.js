/* DMDL helmet bar (the row of 12 team helmets above the menu): settings for the MFLScripts helmet bar app.
   Loaded by the "Helmet Bar (FINAL)" home page message (Header of all pages) after the
   <div id="customHemletbar"> and right before https://www.mflscripts.com/mfl-apps/helmetbar/script.js.
   To change a helmet, edit the matching line here and upload the new image to the DMDL-Helmets repo. */
var BarMaxwidth           = 1148;
var BarMinwidth           = 768;
var helmetPanelHeight     = 60;
var paddingHelmets        = 2;
var reverseHelmet         = true;
var reverseIcon           = false;
var showImgBase2OnHover   = false;
var showImgBase2OnDefault = false;
var helmetBaseURl         = 'https://synergy327.github.io/DMDL-Helmets/';
var helmetBaseImgType     = 'png';
var helmetIconArray       = new Array();

helmetIconArray.push( ({ icon:'clayton_cochinos', hoverIcon:'clayton_cochinos', franchiseId:'0001', showFlag:true }) );               // Clayton Cochinos
helmetIconArray.push( ({ icon:'concord_slurricanes', hoverIcon:'concord_slurricanes', franchiseId:'0003', showFlag:true }) );         // Concord Slurricanes
helmetIconArray.push( ({ icon:'dublin_hooligans', hoverIcon:'dublin_hooligans', franchiseId:'0009', showFlag:true }) );               // Dublin Hooligans
helmetIconArray.push( ({ icon:'fresno_firebrands', hoverIcon:'fresno_firebrands', franchiseId:'0011', showFlag:true }) );             // Fresno Firebrands
helmetIconArray.push( ({ icon:'kissimmee_buttcheeks', hoverIcon:'kissimmee_buttcheeks', franchiseId:'0012', showFlag:true }) );       // Kissimmee Buttcheeks
helmetIconArray.push( ({ icon:'minkler_motor_boaters', hoverIcon:'minkler_motor_boaters', franchiseId:'0002', showFlag:true }) );     // Minkler Motor Boaters
helmetIconArray.push( ({ icon:'placerville_beerdawgs', hoverIcon:'placerville_beerdawgs', franchiseId:'0008', showFlag:true }) );     // Placerville BeerDawgs
helmetIconArray.push( ({ icon:'pleasant_hill_rapscallions', hoverIcon:'pleasant_hill_rapscallions', franchiseId:'0007', showFlag:true }) ); // Pleasant Hill Rapscallions
helmetIconArray.push( ({ icon:'sacramento_butt_thunder', hoverIcon:'sacramento_butt_thunder', franchiseId:'0006', showFlag:true }) ); // Sacramento Butt Thunder
helmetIconArray.push( ({ icon:'san_francisco_samurai', hoverIcon:'san_francisco_samurai', franchiseId:'0005', showFlag:true }) );     // San Francisco Samurai
helmetIconArray.push( ({ icon:'stockton_lightning', hoverIcon:'stockton_lightning', franchiseId:'0010', showFlag:true }) );           // Stockton Lightning
helmetIconArray.push( ({ icon:'west_pittsburg_wolfes', hoverIcon:'west_pittsburg_wolfes', franchiseId:'0004', showFlag:true }) );     // West Pittsburg Wolfes
