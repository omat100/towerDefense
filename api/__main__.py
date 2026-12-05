from flask import Flask

from .src.routes.test import test_bp
from .src.auth.auth import auth_bp
from .src.routes.user import user_bp
from .src.routes.clan import clan_bp
from .src.routes.base import base_bp
from .src.routes.shop import shop_bp
from .src.routes.attack import attack_bp
from .src.routes.train import train_bp
from .src.db.db import db

from datetime import timedelta
import os

from flask_jwt_extended import JWTManager
from flask_cors import CORS

# from dotenv import load_dotenv # remove these two lines as soon as a service is written

# load_dotenv()# this one as well


app = Flask(__name__)
CORS(app, resources={
    r"/api/*": {
        "origins": "https://tower-defense-roan-gamma.vercel.app",
        "allow_headers": ["Content-Type", "Authorization"],
        "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    }
})
app.config["JWT_SECRET_KEY"] = os.environ["JWT_SECRET_KEY"]
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=1)
jwt = JWTManager(app)


#blueprints
app.register_blueprint(test_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(user_bp)
app.register_blueprint(clan_bp)
app.register_blueprint(base_bp)
app.register_blueprint(shop_bp)
app.register_blueprint(attack_bp)
app.register_blueprint(train_bp)


if __name__ == "__main__":
    app.run(port=6050, debug=True)
