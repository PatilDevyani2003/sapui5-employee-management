sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
  ],

  function (
    Controller,
    MessageToast,
    MessageBox,
    JSONModel,
    Filter,
    FilterOperator,
    Sorter,
  ) {
    "use strict";

    return Controller.extend("com.devyani.employeemanagement.controller.App", {
      onInit: function () {
        //Lifecycle Method (provided by SAPUI5)

        var oData = {
          employee: {
            name: "",
            department: "",
            salary: "",
          },

          employees: [],

          employeeCount: 0,
          selectedIndex: -1,

          buttonText: "Add employee",
          sortDescending: false,
        };

        var oModel = new JSONModel(oData); //Create JSON Object -> Create JSON Model -> Attach Model to View
        this.getView().setModel(oModel);
      },

      onAddEmployee: function () {
        //Custom Event Handler (created by us)

        // Step 1: Get the JSON Model attached to the View.
        var oModel = this.getView().getModel();

        var iSelectedIndex = oModel.getProperty("/selectedIndex");

        // Step 2: Read the employee data from the model.
        var oEmployee = oModel.getProperty("/employee");

        // Step 3: Get the employees array from the model.
        var aEmployees = oModel.getProperty("/employees");

        if (
          !oEmployee.name.trim() ||
          oEmployee.name.trim().length < 3 ||
          oEmployee.name.trim().length > 20 ||
          !/^[a-zA-Z\s]+$/.test(oEmployee.name.trim())
        ) {
          MessageBox.error("Please enter a valid name for the employee.");
          return;
        }

        if (
          !oEmployee.department.trim() ||
          oEmployee.department.trim().length < 4 ||
          oEmployee.department.trim().length > 20 ||
          !/^[a-zA-Z\s]+$/.test(oEmployee.department.trim())
        ) {
          MessageBox.error("Please enter a valid department for the employee.");
          return;
        }

        if (
          !oEmployee.salary.trim() ||
          isNaN(oEmployee.salary) ||
          oEmployee.salary <= 40000
        ) {
          MessageBox.error("Please enter a valid salary for the employee.");
          return;
        }

        if (iSelectedIndex === -1) {
          // Add new Employee

          // Add the new employee to the employees array
          aEmployees.push({
            name: oEmployee.name,
            department: oEmployee.department,
            salary: oEmployee.salary,
          });
        } else {
          // Edit existing Employee
          aEmployees[iSelectedIndex] = {
            name: oEmployee.name,
            department: oEmployee.department,
            salary: oEmployee.salary,
          };
        }

        // Refresh the model so the table updates immediately.
        oModel.refresh();

        oModel.setProperty("/employeeCount", aEmployees.length);

        // Clear the input fields after Save/Update.
        oModel.setProperty("/employee", {
          name: "",
          department: "",
          salary: "",
        });
        oModel.setProperty("/selectedIndex", -1); // Reset the selected index

        // Change button text back
        oModel.setProperty("/buttonText", "Add Employee");

        // Show a success message
        MessageToast.show("Employee saved successfully!");
      },

      onDeleteEmployee: function (oEvent) {
        var oButton = oEvent.getSource(); // Get the button that was pressed
        var oContext = oButton.getBindingContext(); // Get the context of the button (which is the employee to be deleted)
        var sPath = oContext.getPath(); // Get the path of the employee to be deleted

        var oModel = this.getView().getModel(); // Get the model
        var aEmployees = oModel.getProperty("/employees"); // Get the employees array

        MessageBox.confirm("Are you sure you want to delete this employee?", {
          title: " Confirm Deletion",
          onClose: function (oAction) {
            if (oAction === MessageBox.Action.OK) {
              var iIndex = parseInt(sPath.split("/")[2]); // Extract the index of the employee from the path

              aEmployees.splice(iIndex, 1); // Remove the employee from the array
              // Refresh the model
              oModel.refresh();

              oModel.setProperty("/employeeCount", aEmployees.length);
            } else {
              MessageToast.show("Deletion cancelled.");
            }
          },
        });
      },

      /*getSource()
        ↓
       getBindingContext()  oContext is like an address, It doesn't directly give you Rahul's data.
        ↓
        ├── getPath()      → Used for Delete so  We only need the address.
        └── getObject()    → Used for Edit  Now we don't need the address. We need Rahul's actual data.*/

      onEditEmployee: function (oEvent) {
        var oButton = oEvent.getSource(); // Get the button that was pressed
        var oContext = oButton.getBindingContext(); // Get the context of the button (which is the employee to be edited)
        var oEmployee = oContext.getObject(); // Get the employee object to be edited

        var sPath = oContext.getPath(); // Get the path of the employee to be edited
        var iIndex = parseInt(sPath.split("/")[2]); // Extract the index of the employee from the path

        var oModel = this.getView().getModel(); // Get the model
        oModel.setProperty("/employee", oEmployee); // Set the employee object to the model so that it can be edited in the input fields
        oModel.setProperty("/selectedIndex", iIndex); // Set the selected index to the model so that we know which employee is being edited
        oModel.setProperty("/buttonText", "Update Employee"); // Change the button text to "Update Employee"
      },

      onSearchEmployee: function (oEvent) {
        var sValue = oEvent.getParameter("newValue");

        var oTable = this.byId("employeeTable");

        var oBinding = oTable.getBinding("items");

        var oFilter1 = new Filter("name", FilterOperator.Contains, sValue);

        var oFilter2 = new Filter(
          "department",
          FilterOperator.Contains,
          sValue,
        );

        var oCombinedFilter = new Filter({
          filters: [oFilter1, oFilter2],
          and: false,
        });

        oBinding.filter(oCombinedFilter);
      },

      onSortEmployee: function () {
        var oModel = this.getView().getModel();

        var bDescending = oModel.getProperty("/sortDescending");

        var oTable = this.byId("employeeTable");

        var oBinding = oTable.getBinding("items");

        var oSorter = new Sorter("name", bDescending);

        oBinding.sort(oSorter);

        // Toggle the sorting order for the next click
        oModel.setProperty("/sortDescending", !bDescending);
      },
    });
  },
);
