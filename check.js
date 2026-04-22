const vi = require('./src/_metronic/i18n/messages/vi-new.json');
const en = require('./src/_metronic/i18n/messages/en-new.json');

console.log(Object.keys(vi).filter(key => !en[key]));
console.log(Object.keys(en).filter(key => !vi[key]));

