let processedCount = 0;
const form = document.getElementById("billingForm");
const resultCard = document.getElementById("resultCard");

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const fields = ["customerName", "consumption", "customerType"];
    for (let field of fields) {
        if (document.getElementById(field).value === "") {
            alert("All fields are strictly required.");
            return;
        }
    }

    const customerName = document.getElementById("customerName").value.trim();
    const consumption = Number(document.getElementById("consumption").value);
    const customerType = document.getElementById("customerType").value;

    if (consumption < 0) {
        alert("Water consumption cannot be negative.");
        return;
    }

    let rate = 0;
    if (consumption <= 20) {
        rate = 25.00;
    } else if (consumption <= 40) {
        rate = 35.00;
    } else if (consumption <= 60) {
        rate = 45.00;
    } else {
        rate = 60.00;
    }

    const grossAmount = consumption * rate;

    let discountPercentage = 0;
    if (customerType === "Senior Citizen") {
        discountPercentage = 0.25;
    } else if (customerType === "Solo Parent") {
        discountPercentage = 0.15;
    }

    const discount = grossAmount * discountPercentage;
    const totalBill = grossAmount - discount;

    processedCount++;
    document.getElementById("transactionCount").textContent = processedCount;

    showBillingStatement(customerName, customerType, consumption, rate, grossAmount, discount, totalBill);

    sendToCloud({
        customerName,
        consumption,
        customerType,
        rate,
        grossAmount,
        discount,
        totalBill
    });
});

form.addEventListener("reset", function() {
    resultCard.classList.add("hidden");
    resultCard.textContent = "";
});

function showBillingStatement(name, type, usage, rate, amount, discount, total) {
    resultCard.classList.remove("hidden");
    
    let template = "==============================\n";
    template += "        WATER BILLING\n";
    template += "==============================\n\n";
    template += `Customer Name : ${name}\n`;
    template += `Customer Type : ${type}\n`;
    template += `Water Usage   : ${usage} cu.m\n`;
    template += `Rate          : P${rate.toFixed(2)}/cu.m\n`;
    template += "------------------------------\n";
    template += `Amount        : P${amount.toFixed(2)}\n`;
    template += `Discount      : P${discount.toFixed(2)}\n`;
    template += "------------------------------\n";
    template += `TOTAL BILL    : P${total.toFixed(2)}\n`;
    template += "==============================";

    resultCard.textContent = template;
}

function sendToCloud(record) {
    const scriptUrl = "https://script.google.com/macros/s/AKfycbzm6NwHKhFBZegfqy6R5MJoshcrHKJIICATeZ9hkPDRzdOIHOfLdxghxAW974ANw1It/exec";
    fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(record)
    })
    .catch(error => console.log("Cloud execution failed", error));
}
