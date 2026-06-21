"""Helper script to generate the sample products Excel file."""
import pandas as pd

# Product data
products = pd.DataFrame({
    "Product ID": ["PRD-001", "PRD-002", "PRD-003", "PRD-004", "PRD-005", "PRD-006", "PRD-007", "PRD-008", "PRD-009", "PRD-010"],
    "Product Name": [
        "UltraBook Pro 15", "CloudSync Hub", "SmartDesk Ergo", "NoiseClear Headphones",
        "PowerBank Ultra 20K", "SecureVault USB", "AirPure Mini", "SnapLens 4K Webcam",
        "ThermoMug Smart", "FlexCharge Wireless Pad"
    ],
    "Category": [
        "Laptops", "Networking", "Furniture", "Audio",
        "Accessories", "Storage", "Home & Office", "Peripherals",
        "Lifestyle", "Accessories"
    ],
    "Price (USD)": [1299.99, 199.99, 549.00, 249.99, 59.99, 89.99, 129.00, 79.99, 34.99, 44.99],
    "In Stock": [True, True, False, True, True, True, False, True, True, True],
    "Description": [
        "15-inch laptop with Intel i7, 16GB RAM, 512GB SSD. Ideal for professionals and developers. 12-hour battery life.",
        "Mesh WiFi system covering up to 5,000 sq ft. Supports WiFi 6E with automatic channel optimization.",
        "Height-adjustable standing desk with memory presets. Bamboo top, supports up to 150 lbs. Electric motor lift.",
        "Active noise cancellation headphones with 40-hour battery. Bluetooth 5.3, multipoint connection, foldable design.",
        "20,000mAh portable charger with 65W USB-C PD. Charges laptops and phones simultaneously. LED display.",
        "256GB encrypted USB drive with fingerprint lock. USB 3.2 Gen 2, read speeds up to 1050 MB/s.",
        "HEPA air purifier for rooms up to 200 sq ft. 3-stage filtration, whisper-quiet operation at 25dB.",
        "4K webcam with autofocus and built-in ring light. Compatible with Zoom, Teams, and Google Meet.",
        "Smart temperature-controlled mug that keeps drinks at your preferred temperature for up to 3 hours via app.",
        "15W Qi-certified wireless charging pad. Compatible with iPhone, Samsung, and all Qi-enabled devices. Slim design."
    ],
})

# FAQ data
faqs = pd.DataFrame({
    "Question": [
        "What is the return policy?",
        "How long does shipping take?",
        "Do you offer international shipping?",
        "How can I track my order?",
        "What payment methods do you accept?",
        "Is there a warranty on products?",
        "How do I contact customer support?",
        "Can I cancel my order after placing it?",
    ],
    "Answer": [
        "We offer a 30-day return policy on all products. Items must be in original packaging and unused condition. Refunds are processed within 5-7 business days.",
        "Standard shipping takes 5-7 business days. Express shipping (2-3 business days) is available for an additional $15. Free shipping on orders over $100.",
        "Yes, we ship to over 50 countries worldwide. International shipping takes 10-15 business days. Customs fees may apply depending on your country.",
        "Once your order ships, you will receive an email with a tracking number. You can also check order status by logging into your account on our website.",
        "We accept Visa, Mastercard, American Express, PayPal, Apple Pay, and Google Pay. All transactions are secured with 256-bit SSL encryption.",
        "All products come with a 1-year manufacturer warranty. Extended warranty plans (2 or 3 years) are available for purchase at checkout.",
        "You can reach us via email at support@acmecorp.com, by phone at 1-800-555-ACME (Mon-Fri 9AM-6PM EST), or through live chat on our website.",
        "Orders can be cancelled within 2 hours of placement for a full refund. After that, please initiate a return once you receive the product.",
    ],
})

# Write to Excel with multiple sheets
with pd.ExcelWriter("d:/Users/lenovo/Documents/Academic/Data Science X AI Bootcamp/RAG/sample_data/products.xlsx", engine="openpyxl") as writer:
    products.to_excel(writer, sheet_name="Products", index=False)
    faqs.to_excel(writer, sheet_name="FAQs", index=False)

print("Done! Created sample_data/products.xlsx with 'Products' and 'FAQs' sheets")
