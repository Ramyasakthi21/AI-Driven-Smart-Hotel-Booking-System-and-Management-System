from app import create_app
from app.models import db, Setting

app = create_app()
with app.app_context():
    s = Setting.query.filter_by(key='hotel_name').first()
    if s:
        s.value = 'RD Serenity Hotel'
        db.session.commit()
        print('Updated hotel name to RD Serenity Hotel')
    else:
        new_s = Setting(key='hotel_name', value='RD Serenity Hotel', description='Hotel name')
        db.session.add(new_s)
        db.session.commit()
        print('Created hotel name as RD Serenity Hotel')
