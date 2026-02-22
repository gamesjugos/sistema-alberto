import re

def validate_email(email):
    """Validate email format"""
    pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    return re.match(pattern, email) is not None

def validate_cedula(cedula):
    """Validate Venezuelan cedula format (XX.XXX.XXX or XXXXXXXX)"""
    pattern = r'^\d{1,8}(\.\d{3}){0,2}$'
    return re.match(pattern, cedula) is not None

def validate_phone(phone):
    """Validate phone number (basic validation)"""
    pattern = r'^\+?\d{10,15}$'
    return re.match(pattern, phone) is not None