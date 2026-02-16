cd backend
npx prisma studio
pour accéder au données de creds


hash pass: 
node -e "console.log(require('bcrypt').hashSync('aziz', 10))"

applying new schema:
npx prisma migrate dev --name structural_update
npx prisma generate