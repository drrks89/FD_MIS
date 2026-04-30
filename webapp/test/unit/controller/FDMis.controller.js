/*global QUnit*/

sap.ui.define([
	"com/fdmis/fdmis/controller/FDMis.controller"
], function (Controller) {
	"use strict";

	QUnit.module("FDMis Controller");

	QUnit.test("I should test the FDMis controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
