from flask_login import LoginManager
from flask_sqlalchemy import SQLAlchemy

# Centralized extension instances to prevent circular imports.
db = SQLAlchemy()
login_manager = LoginManager()
login_manager.login_view = "login"
login_manager.login_message_category = "info"
