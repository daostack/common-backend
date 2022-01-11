import { testFlag } from '../../helpers';

const template = `<div dir="auto">
היי {{proposerName}}, ברכות!
<br /><br />
ההצעה שלך, "{{proposal}}", ב"{{commonName}}" - אושרה.
<br /><br />
**כדי שנוכל להעביר לך את הכספים, חשוב לעמוד בהנחיות  -**
<br /><br />
1. לרכוש  מה שאושר בקומון* ולבקש שירשמו חשבונית מס / קבלה עבור "{{commonName}}" עם ציון של שמך הפרטי
2. להעלות את חשבוניות המס / קבלות בלינק למטה
3. הכסף יועבר לחשבונך תוך 7 ימי עסקים, ובמקביל נעדכן על ההעברה במייל
<br /><br />
לינק להעברת החשבוניות
{{uploadInvoicesPageLink}}
<br /><br />
*חשוב לוודא מראש - את הכספים מהקומון ניתן להעביר רק לחבר קומון שהעלה את ההצעה. זו הדרך שלנו למנוע הלבנות הון בפלטפורמה ולכן, לפני העברת הכספים, יש לוודא פרטים אלה.
<br /><br />
פרטי בנק:
{{proposerBankDetails}}
<br /><br />
מספר סידורי: {{proposalId}}
<br />
סכום לתשלום: {{fundingAmount}}

<br /><br />
<br /><br />
תודה,
<br />
צוות Common
<br />
({{fromEmail}})
</div>
`;

const emailStubs = {
  proposerName: {
    required: true
  },
  proposal: {
    required: true
  },
  fundingAmount: {
    required: true
  },
  commonName: {
    required: true
  },
  proposalId: {
    required: true
  },
  fromEmail: {
    required: true
  },
  uploadInvoicesPageLink: {
    required: true
  },
  proposerBankDetails: {
    require: true,
  },
};

export const proposerFundingRequestAcceptedIsraeli = {
  subject: `${testFlag()}ההצעה שלך ב- Common אושרה!`,
  emailStubs,
  template,
};
