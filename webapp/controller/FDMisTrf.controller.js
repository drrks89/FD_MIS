sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library"
], function (Controller,Filter,FilterOperator,Spreadsheet,library) {
    "use strict";

    return Controller.extend("com.fdmis.fdmis.controller.FDMisTrf", {

        onInit: function () {
            //when press the row then it should redirect the FDMisTrf page
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("RouteFDMisTrf")
                .attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function(oEvent) {
            var oArgs = oEvent.getParameter("arguments");
            var sPayer = oArgs.Payer;
            var sBukrs = oArgs.Bukrs;
            var sProdType = oArgs.ProdType;
            var sOnDate = oArgs.AsOnDate;

            var sBindingPath = "FDMISTrfModel>/ZC_FD_MIS_TRF(p_bukrs='" + sBukrs +
               "',p_prodtype='" + sProdType + "',p_asOnDate='" + sOnDate +
                "')/Set";

            var oTable = this.byId("FDTrfTable");
            oTable.unbindItems();

            oTable.bindItems({
                path: sBindingPath,
                filters: [
                    new Filter("Payer", FilterOperator.EQ, sPayer)
                ],

                template: new sap.m.ColumnListItem({
                    type: "Navigation",
                    cells: [
                        new sap.m.Text({ text: "{FDMISTrfModel>TRMNo}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>FlowType}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>BankName}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>Payer}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>FDNumber}" }),
                        new sap.m.Text({
                            text: {
                                path: "FDMISTrfModel>TermStart",
                                type: "sap.ui.model.type.Date",
                                formatOptions: {
                                    pattern: "dd-MM-yyyy"
                                }
                            }
                        }),
                        new sap.m.Text({
                            text: {
                                path: "FDMISTrfModel>TermEnd",
                                type: "sap.ui.model.type.Date",
                                formatOptions: {
                                    pattern: "dd-MM-yyyy"
                                }
                            }
                        }),
                        new sap.m.Text({ text: "{FDMISTrfModel>Rate}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>Annualised}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>Tenor}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>InvestmentAmount}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>MaturityAmount}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>AccrualDays}" }),
                        new sap.m.Text({ text: "{FDMISTrfModel>Interest}" })
                    ]
                }),
                templateShareable: false
            });
        },

        // onNavBack: function () {
        //     sap.ui.core.UIComponent.getRouterFor(this).navTo("RouteFDMis");
        // }
        
        onExportPress: function () {
            var oTable = this.byId("FDTrfTable");
            var oBinding = oTable.getBinding("items");

            if (!oBinding) {
                sap.m.MessageToast.show("No data to export");
                return;
            }

            var aCols = [
                { label: "Transaction", property: "TRMNo" },
                { label: "Flow Type", property: "FlowType" },
                { label: "Bank Name", property: "BankName" },
                { label: "Payer", property: "Payer" },
                { label: "FD Number", property: "FDNumber" },
                { label: "Term Start", property: "TermStart", type: "date" },
                { label: "Term End", property: "TermEnd", type: "date" },
                { label: "Rate", property: "Rate" },
                { label: "Annualised", property: "Annualised" },
                { label: "Tenor", property: "Tenor" },
                { label: "Investment Amount", property: "InvestmentAmount", type: "number" },
                { label: "Maturity Amount", property: "MaturityAmount", type: "number" },
                { label: "Accrual Days", property: "AccrualDays" },
                { label: "Interest", property: "Interest", type: "number" }
            ];

            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oBinding,
                fileName: "FDMIS_Transaction_Details.xlsx"
            };

            var oSpreadsheet = new Spreadsheet(oSettings);
            oSpreadsheet.build().finally(function () {
                oSpreadsheet.destroy();
            });
        }

       
    });
});