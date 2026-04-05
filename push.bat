@echo off
echo O'zgarishlar Git-ga qoshib olinmoqda...
git add .
echo Vaqtinchalik saqlanmoqda (commit)...
git commit -m "Sozlanglan o'zgarishlar va dark-light rejim"
echo GitHub-ga yuklanmoqda... (Kuting)
git push git@github.com:Rasulbek917/onlayn-maktab.git main || git push git@github.com:Rasulbek917/onlayn-maktab.git master || git push origin main
echo Barcha ishlar yakunlandi! 
pause
