# Acme Services - Engagement Management

**Candidate:** Lionel Andriy Pastrana Cajavilca

## 1. What was built
A complete vertical slice in Salesforce to track customer Engagements. The solution includes:
- **Data Model:** A custom `Engagement__c` object linked to Accounts, Contacts, and Opportunities via Lookup relationships.
- **Backend:** `EngagementController.cls` using SOQL with `USER_MODE` to securely fetch data.
- **Frontend:** A Lightning Web Component (`engagementSummary`) that displays Opportunity data and creates follow-up Tasks without requiring Apex DML.
- **UI:** A custom Lightning Record Page for Engagements incorporating the LWC and Activity Timeline.
- **Automation:** A Record-Triggered Flow to auto-create Tasks when Opportunities enter the "Negotiation/Review" stage.
- **Analytics:** A List View and a Pipeline Report with custom charts.

## 2. Assumptions
- **Opportunity-Engagement Relationship:** The prompt requested automation when an Opportunity changes stage and its related Engagement is populated. Since Engagement looks up to Opportunity (Many-to-One), the Flow assumes we trigger on Opportunity and use the Opportunity ID.
- **Task Type Field:** The standard `Type` field on the Task object is sometimes hidden/disabled in newer Developer Editions. I assumed it was acceptable to omit this specific field assignment if it caused permission errors during deployment, ensuring the core functionality (Task creation) worked flawlessly.
- **Testing Data:** Mock records (Accounts, Contacts, Opportunities) were created manually to validate relationships and data flow.

## 3. How to test each item
- **#3 (Data Model):** Navigate to the App Launcher > "Engagements". Click "New". Verify that you can select an Account, Contact, and Opportunity, and fill in the Budget, Dates, and Status.
- **#4 & #5 (Apex & LWC):** Open any existing Engagement record that has a Related Opportunity (with an Amount > 0). The `Engagement Summary` component on the page will automatically display the correct Amount.
- **#6 (LWC Action):** On the same Engagement record page, click the "Quick Follow-Up Call" button in the LWC. A green success toast will appear, and a new Task will instantly populate in the Activity Timeline.
- **#7 (Flow):** Navigate to any Opportunity. Change the Stage to `Negotiation/Review` and save. Check the Activity Timeline to verify a new "Prepare proposal" task was automatically assigned to the owner.
- **#8 (Reports):** Navigate to the "Reports" tab and open the "Pipeline de Engagements" report to see the bar chart. Navigate to the "Engagements" tab, select the "High-Value Engagements" list view, and click the chart icon to see the donut chart.

## 4. Links/Paths to Source Code
- **LWC:** `/force-app/main/default/lwc/engagementSummary`
- **Apex Class:** `/force-app/main/default/classes/EngagementController.cls`

## 5. Analytics Names
- **Report Name:** `Pipeline de Engagements`
- **List View Name:** `High-Value Engagements`
