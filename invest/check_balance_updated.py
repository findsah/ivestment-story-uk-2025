import pandas as pd
from datetime import datetime, timedelta

# Read the transaction data
df = pd.read_csv('outflows_summary_post_july28.csv')

# Convert date strings to datetime objects
df['Date'] = pd.to_datetime(df['Date'])

# Add the new income transactions
df = df._append({
    'Date': pd.to_datetime('2025-08-15'),  # Assuming these came after the last transaction
    'Recipient/Payee': 'Dominos',
    'Description/Reference': 'Payment from Dominos',
    'Amount (£)': 7000.00,
    'Category/Purpose': 'Income',
    'Destination/Bank': 'Main Account'
}, ignore_index=True)

df = df._append({
    'Date': pd.to_datetime('2025-08-16'),
    'Recipient/Payee': 'Dominos',
    'Description/Reference': 'Payment from Dominos',
    'Amount (£)': 3100.00,
    'Category/Purpose': 'Income',
    'Destination/Bank': 'Main Account'
}, ignore_index=True)

# Sort by date (ascending)
df = df.sort_values('Date')

# Function to clean and convert amount to float
def clean_amount(amount):
    if isinstance(amount, str):
        # Remove any non-numeric characters except decimal point and negative sign
        amount = ''.join(c for c in amount if c.isdigit() or c in '.-')
    try:
        return float(amount) if amount else 0.0
    except (ValueError, TypeError):
        return 0.0

# Clean the amount column
df['Amount_cleaned'] = df['Amount (£)'].apply(clean_amount)

# Set starting balance (as of July 28th, 2025)
balance = 70000.00  # Starting balance on July 28th, 2025

# Filter transactions after July 28th, 2025
start_date = pd.to_datetime('2025-07-28')
df_after = df[df['Date'] > start_date].copy()

print("Balance as of July 28th, 2025: £{:,.2f}".format(balance))
print("\nTransactions after July 28th, 2025:")
print("-" * 100)

# Calculate running balance
for index, row in df_after.iterrows():
    amount = row['Amount_cleaned']
    balance += amount  # Add to balance (negative amounts will be subtracted)
    
    print("Date: {}".format(row['Date'].strftime('%Y-%m-%d')))
    print("Description: {}".format(row['Description/Reference']))
    print("Amount: £{:,.2f}".format(amount))
    print("New Balance: £{:,.2f}".format(balance))
    print("-" * 100)

# Calculate total inflows and outflows
total_credits = df_after[df_after['Amount_cleaned'] > 0]['Amount_cleaned'].sum()
total_debits = abs(df_after[df_after['Amount_cleaned'] < 0]['Amount_cleaned'].sum())

print("\nSummary:")
print("Starting Balance (July 28th, 2025): £{:,.2f}".format(70000.00))
print("Total Credits: £{:,.2f}".format(total_credits))
print("Total Debits: £{:,.2f}".format(total_debits))
print("Calculated Current Balance: £{:,.2f}".format(balance))

# Save the detailed transaction log
df_after.to_csv('updated_transactions_after_july28.csv', index=False)
print("\nUpdated transactions saved to: updated_transactions_after_july28.csv")
