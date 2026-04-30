sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/UIComponent",
    "sap/ui/core/Fragment",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library"
], (Controller,MessageToast, UIComponent,Fragment,MessageBox,Spreadsheet,library) => {
    "use strict";

    return Controller.extend("com.fdmis.fdmis.controller.FDMis", {

        onInit() { 
            // var oDatePicker = this.getView().byId("onDatePicker");
            // oDatePicker.setMinDate(new Date());
        },
        
        onGoPress: function () {
            var oView = this.getView();
            var sCompanyCode = this.byId("comCodeInput").getValue();
            var sProductType = this.byId("prodTypeInput").getValue();
            var sAsOnDate  = this.byId("onDatePicker").getDateValue();
            var oTable = oView.byId("FDTable");

            
            if (!sCompanyCode || !sProductType || !sAsOnDate) {
                sap.m.MessageBox.warning("Please fill all input fields before searching.");
                return;
            }

            var fnFormatToABAP = function (oDate) {
                var y = oDate.getFullYear();
                var m = ("0" + (oDate.getMonth() + 1)).slice(-2);
                var d = ("0" + oDate.getDate()).slice(-2);
                return y + m + d;
            };

            var sOnDate = fnFormatToABAP(sAsOnDate);

            var sBindingPath =
            "/ZC_FD_MIS_SUMM(p_bukrs='" + sCompanyCode + 
             "',p_prodtype='" + sProductType + "',p_asOnDate='" + sOnDate + "')/Set";

            var oTemplate = oView.byId("FDTableItem").clone();

            oTable.bindItems({
                path: sBindingPath,
                template: oTemplate,
                templateShareable: true
            });

        },
        onCompanyCodeChange: function (oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();

            if (sValue.length > 4) {
                sap.m.MessageToast.show("Maximum length is 4");
                oInput.setValue(sValue.substring(0, 4));
            }
        },
        onProdTypeChange: function (oEvent) {
            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();

            var sFiltered = sValue.replace(/[^a-zA-Z0-9]/g, "");

            if (sFiltered.length > 3) {
                sFiltered = sFiltered.substring(0, 3);
                sap.m.MessageToast.show("Maximum length is 3");
            }

            if (sValue !== sFiltered) {
                oInput.setValue(sFiltered);
            }
        },

        onRowPress: function (oEvent) {
            var oItem = oEvent.getSource();
            var oCtx = oItem.getBindingContext();
            var oData = oCtx.getObject();

            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

            var sCompanyCode = this.byId("comCodeInput").getValue();
            var sProductType = this.byId("prodTypeInput").getValue();

            var fnFormatToABAP = function (oDate) {
                if (!oDate) return "";
                var y = oDate.getFullYear();
                var m = ("0" + (oDate.getMonth() + 1)).slice(-2);
                var d = ("0" + oDate.getDate()).slice(-2);
                return y + m + d;
            };

            var sOnDate = fnFormatToABAP(this.byId("onDatePicker").getDateValue());

            oRouter.navTo("RouteFDMisTrf", {
                Payer: oData.Payer,
                Bukrs: sCompanyCode,
                ProdType: sProductType,
                AsOnDate: sOnDate
            });
        },
        
    //    onNavBack: function () {
    //         sap.ui.core.UIComponent.getRouterFor(this)
    //         .navTo("RouteHome");

    //         this.byId("prodTypeInput").setValue("");
    //         this.byId("onDatePicker").setValue("");

    //         var oTable = this.byId("FDTable");
    //         if (oTable) {
    //             oTable.unbindItems();
    //             oTable.removeAllItems();
    //         }
    //     },

        onChartPress: async function () {
            var oView = this.getView();
            var sCompanyCode = this.byId("comCodeInput").getValue();
            var sProductType = this.byId("prodTypeInput").getValue();

            var fnFormatToABAP = function (oDate) {
                if (!oDate) return "";
                var y = oDate.getFullYear();
                var m = ("0" + (oDate.getMonth() + 1)).slice(-2);
                var d = ("0" + oDate.getDate()).slice(-2);
                return y + m + d;
            };

            var sOnDate = fnFormatToABAP(this.byId("onDatePicker").getDateValue());

            if (!sCompanyCode || !sProductType || !sOnDate) {
                sap.m.MessageBox.warning("Please select all input first.");
                return;
            }

            if (!this._oChartDialog) {
                this._oChartDialog = await this.loadFragment({
                    name: "com.fdmis.fdmis.fragment.FDMisPayerChart"
                });
                oView.addDependent(this._oChartDialog);
            }

            this._oChartDialog.open();

            var sBindingPath =
                "/ZC_FD_MIS_SUMM(p_bukrs='" + sCompanyCode +
                "',p_prodtype='" + sProductType +
                "',p_asOnDate='" + sOnDate + "')/Set";

            var aChartIds = [
                "chartCurrentFD",
                "chartBoardLimit",
                "chartBalanceLimit",
                "chartTotalFD"
            ];

            aChartIds.forEach(function (sId) {

                var oChart = this.byId(sId);

                if (oChart && oChart.getDataset()) {
                    oChart.setBusy(true);
                    oChart.getDataset().unbindData();
                    oChart.getDataset().bindData({
                        path: sBindingPath,
                        events: {
                            dataRequested: function () {
                                oChart.setBusy(true);
                            },
                            dataReceived: function () {
                                oChart.setBusy(false);
                            }
                        }
                    });
                }
            }.bind(this));
        },

        onCloseChart: function () {
            var oChart = this.byId("FDMisChart");
            
            if (oChart) {
                oChart.setBusy(true);
                var oBinding = oChart.getDataset().getBinding("data");
                if (oBinding) {
                    oBinding.refresh();
                }
            }
            this._oChartDialog.close();
        },
        // onLogoPress: function () {
        //     var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        //     oRouter.navTo("RouteHome");

        //     this.byId("prodTypeInput").setValue("");
        //     this.byId("onDatePicker").setValue("");

        //     var oTable = this.byId("FDTable");
        //     if (oTable) {
        //         oTable.unbindItems();
        //         oTable.removeAllItems();
        //     }
        // },
        onExportPress: function () {
            var oTable = this.byId("FDTable");
            var oBinding = oTable.getBinding("items");

            if (!oBinding) {
                sap.m.MessageToast.show("No data to export");
                return;
            }

            var aCols = [
                { label: "Payer", property: "Payer" },
                { label: "Bank Name", property: "BankName" },
                { label: "Board Limit", property: "BoardLimit" },
                { label: "Current FD", property: "CurrentFD" },
                { label: "Callable", property: "Callable" },
                { label: "Non-Callable", property: "NonCallable" },
                { label: "FD Lein", property: "FD_Lein" },
                { label: "FD Free Of Charge", property: "FD_FreeOfCharge" },
                { label: "Avg FD Rate", property: "AvgFDRate" },
                { label: "Balance FD Limits", property: "BalanceFDLimits" },
                { label: "New FD", property: "NewFD" },
                { label: "Total FD with Proposed Amount", property: "TotalFDwithProposedAmount" }
            ];

            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oBinding,
                fileName: "FDMIS_Report.xlsx"
            };

            var oSpreadsheet = new Spreadsheet(oSettings);
            oSpreadsheet.build().finally(function () {
                oSpreadsheet.destroy();
            });
        }
    });
});