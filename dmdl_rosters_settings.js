/* DMDL Rosters page: settings for the MFLScripts tabbed roster / trade app.
   Loaded by the "Rosters" home page message (Footer of all pages) right before
   https://www.mflscripts.com/mfl-apps/rosters/script.js, so the values exist when that script runs.
   Plain variable settings only. The look of the roster column is in the skin (DMDL_skin.css). */
var tradeViewPermission = true;     // true = display trade button, false = hide trade button
var showTradesDefault   = false;    // true = show the trades tab on page load (needs tradeViewPermission true), false = roster tab
var fid_commish         = "0001";   // 4 digit franchise ID of the commissioner's franchise
var showNav             = false;    // true = MFL nav menu for weekly rosters and display grid, false = hide it
var showMFLdefaultBtn   = true;     // true = add a button to show MFL's default rosters page
var showAllstatus       = true;     // true = always show roster IR, Taxi Squad and Assets on page load (can be toggled)
var rosCapdisplay       = '0';      // 0=icon; 1=logo; 2=name; 3=abbrev; 4=default appearance (roster table captions)

var leagueTypeNormal    = true;     // true for leagues without contracts or salaries (DMDL has none)

var SetLeftColumnWidth  = 150;      // width of the icons that toggle to display rosters (200px max)
var SetCaptionIconWidth = 250;      // width of icons in roster table captions
var RosterEnableMedia   = true;     // true = skin uses responsive design

// Trade calculator (salary and contract leagues only); off for DMDL
var showCalculator      = false;
var showTopCalculator   = false;
var calcHeaderName      = 'Giving Away';
var hideTilClk          = false;
