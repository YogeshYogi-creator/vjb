from pathlib import Path

replacements = [
    ('<Grid item xs={12} sm={6}>\n                      <Controller\n                        name="name"', '<Grid size={{ xs: 12, sm: 6 }}>\n                      <Controller\n                        name="name"'),
    ('<Grid item xs={12} sm={6}>\n                      <Controller\n                        name="student_id"', '<Grid size={{ xs: 12, sm: 6 }}>\n                      <Controller\n                        name="student_id"'),
    ('<Grid item xs={12} sm={4}>\n                      <Controller\n                        name="school"', '<Grid size={{ xs: 12, sm: 4 }}>\n                      <Controller\n                        name="school"'),
    ('<Grid item xs={12} sm={4}>\n                      <Controller\n                        name="class"', '<Grid size={{ xs: 12, sm: 4 }}>\n                      <Controller\n                        name="class"'),
    ('<Grid item xs={12} sm={4}>\n                      <Controller\n                        name="section"', '<Grid size={{ xs: 12, sm: 4 }}>\n                      <Controller\n                        name="section"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="gender"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="gender"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="age"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="age"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="blood_group"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="blood_group"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="admission_year"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="admission_year"'),
    ('<Grid item xs={12} sm={4}>\n                      <Controller\n                        name="father"', '<Grid size={{ xs: 12, sm: 4 }}>\n                      <Controller\n                        name="father"'),
    ('<Grid item xs={12} sm={4}>\n                      <Controller\n                        name="mother"', '<Grid size={{ xs: 12, sm: 4 }}>\n                      <Controller\n                        name="mother"'),
    ('<Grid item xs={12} sm={4}>\n                      <Controller\n                        name="mobile"', '<Grid size={{ xs: 12, sm: 4 }}>\n                      <Controller\n                        name="mobile"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="village"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="village"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="taluk"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="taluk"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="district"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="district"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="state"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="state"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="paid_amount"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="paid_amount"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="balance_amount"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="balance_amount"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="payment_status"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="payment_status"'),
    ('<Grid item xs={12} sm={3}>\n                      <Controller\n                        name="payment_date"', '<Grid size={{ xs: 12, sm: 3 }}>\n                      <Controller\n                        name="payment_date"'),
]

path = Path('src/pages/StudentDetails/StudentDetailsPage.tsx')
text = path.read_text(encoding='utf-8')
for old, new in replacements:
    if old in text:
        text = text.replace(old, new)
path.write_text(text, encoding='utf-8')
print('student details grid replacements applied')
