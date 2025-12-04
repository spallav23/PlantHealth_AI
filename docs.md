# dependences 
- docker
- node 18+
- python 3.10+
- conda
- pip

# start 
## mongodb 

cd Database
docker-compose up -d --build


## python backend

conda create -n tf-m10 python=3.10
conda activate tf-m10
pip install -r requirements.txt
pip install tensorflow-macos==2.16.2 tensorflow-metal

python check_mps.py
python app.py


## node backend

cd Backend
npm i
npm start


## Frontend

cd Frontend
npm i 
npm run dev