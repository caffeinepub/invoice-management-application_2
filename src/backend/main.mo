import AccessControl "authorization/access-control";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";

actor {
  type LineItem = {
    id : Nat;
    description : Text;
    quantity : Nat;
    rate : Nat;
    total : Nat;
  };

  module LineItem {
    public func compareById(item1 : LineItem, item2 : LineItem) : Order.Order {
      Nat.compare(item1.id, item2.id);
    };
  };

  type Invoice = {
    id : Nat;
    clientName : Text;
    invoiceNumber : Text;
    date : Time.Time;
    items : [LineItem];
    taxPercentage : Nat;
    subtotal : Nat;
    taxAmount : Nat;
    total : Nat;
  };

  module Invoice {
    public func compareById(invoice1 : Invoice, invoice2 : Invoice) : Order.Order {
      Nat.compare(invoice1.id, invoice2.id);
    };
  };

  let invoices = Map.empty<Principal, Map.Map<Nat, Invoice>>();
  var nextInvoiceId = 1;
  var nextLineItemId = 1;

  let accessControlState = AccessControl.initState();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getInvoice(id : Nat) : async Invoice {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };

    switch (invoices.get(caller)) {
      case (null) { Runtime.trap("No invoices found for this user") };
      case (?userInvoices) {
        switch (userInvoices.get(id)) {
          case (null) { Runtime.trap("Invoice not found") };
          case (?invoice) { invoice };
        };
      };
    };
  };

  public query ({ caller }) func getAllInvoices() : async [Invoice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };

    switch (invoices.get(caller)) {
      case (null) { [] };
      case (?userInvoices) { userInvoices.values().toArray().sort(Invoice.compareById) };
    };
  };

  public query ({ caller }) func searchInvoices(searchTerm : Text) : async [Invoice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search invoices");
    };

    switch (invoices.get(caller)) {
      case (null) { [] };
      case (?userInvoices) {
        userInvoices.values().toArray().filter(
          func(invoice) {
            invoice.clientName.contains(#text searchTerm) or invoice.invoiceNumber.contains(#text searchTerm);
          }
        );
      };
    };
  };

  public shared ({ caller }) func createInvoice(invoiceInput : {
    clientName : Text;
    invoiceNumber : Text;
    date : Time.Time;
    items : [({ description : Text; quantity : Nat; rate : Nat })];
    taxPercentage : Nat;
  }) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create invoices");
    };

    if (invoiceInput.clientName.isEmpty()) {
      Runtime.trap("Client name cannot be empty");
    };

    if (invoiceInput.invoiceNumber.isEmpty()) {
      Runtime.trap("Invoice number cannot be empty");
    };

    let lineItems = invoiceInput.items.map(
      func(item) {
        let total = item.quantity * item.rate;
        let lineItem : LineItem = {
          id = nextLineItemId;
          description = item.description;
          quantity = item.quantity;
          rate = item.rate;
          total;
        };
        nextLineItemId += 1;
        lineItem;
      }
    );

    let subtotal = lineItems.foldLeft(
      0,
      func(total, item) {
        total + item.total;
      },
    );

    let taxAmount = (subtotal * invoiceInput.taxPercentage) / 100;
    let total = subtotal + taxAmount;
    let invoiceId = nextInvoiceId;

    let invoice : Invoice = {
      id = invoiceId;
      clientName = invoiceInput.clientName;
      invoiceNumber = invoiceInput.invoiceNumber;
      date = invoiceInput.date;
      items = lineItems;
      taxPercentage = invoiceInput.taxPercentage;
      subtotal;
      taxAmount;
      total;
    };

    switch (invoices.get(caller)) {
      case (null) {
        let newUserInvoices = Map.empty<Nat, Invoice>();
        newUserInvoices.add(invoiceId, invoice);
        invoices.add(caller, newUserInvoices);
        nextInvoiceId += 1;
        invoiceId;
      };
      case (?existingInvoices) {
        existingInvoices.add(invoiceId, invoice);
        nextInvoiceId += 1;
        invoiceId;
      };
    };
  };

  public shared ({ caller }) func updateInvoice(id : Nat, invoiceInput : {
    clientName : Text;
    invoiceNumber : Text;
    date : Time.Time;
    items : [({ description : Text; quantity : Nat; rate : Nat })];
    taxPercentage : Nat;
  }) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update invoices");
    };

    switch (invoices.get(caller)) {
      case (null) { Runtime.trap("No invoices found for this user") };
      case (?userInvoices) {
        switch (userInvoices.get(id)) {
          case (null) { Runtime.trap("Invoice not found") };
          case (?_existingInvoice) {
            let lineItems = invoiceInput.items.map(
              func(item) {
                let total = item.quantity * item.rate;
                let lineItem : LineItem = {
                  id = nextLineItemId;
                  description = item.description;
                  quantity = item.quantity;
                  rate = item.rate;
                  total;
                };
                nextLineItemId += 1;
                lineItem;
              }
            );

            let subtotal = lineItems.foldLeft(
              0,
              func(total, item) {
                total + item.total;
              },
            );

            let taxAmount = (subtotal * invoiceInput.taxPercentage) / 100;
            let total = subtotal + taxAmount;

            let updatedInvoice : Invoice = {
              id;
              clientName = invoiceInput.clientName;
              invoiceNumber = invoiceInput.invoiceNumber;
              date = invoiceInput.date;
              items = lineItems;
              taxPercentage = invoiceInput.taxPercentage;
              subtotal;
              taxAmount;
              total;
            };

            userInvoices.add(id, updatedInvoice);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteInvoice(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete invoices");
    };

    switch (invoices.get(caller)) {
      case (null) { Runtime.trap("No invoices found for this user") };
      case (?userInvoices) {
        if (not userInvoices.containsKey(id)) {
          Runtime.trap("Invoice not found");
        };
        userInvoices.remove(id);
      };
    };
  };
};
