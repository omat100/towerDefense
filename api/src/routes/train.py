from flask import Blueprint, request

from ..models.attack import Army, Troop, STARTER_TROOPS
from ..models.user import User

from flask_jwt_extended import jwt_required, get_jwt_identity

train_bp = Blueprint("train", __name__, url_prefix="/api/train")

PRICES = {
    "Soldier": [40, 20], # gold, elixir
    "Tank": [50, 40],
    "Balloon": [40, 80]
}

# just returns all soldiers of a particular user
@train_bp.get("/")
@jwt_required()
def get_troops():
    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404
    ##$# this was just done for checking it that user exists
    ### because no reference field of the user exists in user model
    ### need to change it
    army = Army.objects(user_id=user.user_id).first()
    if not army:
        army = Army(
            user_id=user.user_id,
            troops=[
            Troop(troop_type=troop, count=count)
            for troop, count in STARTER_TROOPS.items()
        ])
        army.save()
    return {
        "status": "success",
        "troops":{
            troop.troop_type: troop.count
            for troop in army.troops
        }
    }, 200

# buying troops
@train_bp.patch("/buy")
@jwt_required()
def buy_em():
    user = User(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user found"}, 404

    data = request.get_json(silent=True) or {}
    
    quantity = data.get("quantity")
    troop = data.get("troop")

    if not quantity: return {"status": "No quantity in request"}, 403
    if not troop: return {"status": "No troop in request"}, 403

    if troop not in PRICES.keys(): return {"status": f"{troop} is not a valid type of troop"}, 403

    army = Army.objects(user_id=user.user_id).first()
    if not army: return {"status": "No army found"}, 403

    if user.gold < PRICES[troop][0]*quantity or user.elixir < PRICES[troop][1]*quantity:
        return {"status": "Not enough funds"}, 403

    user.gold -= PRICES[troop][0]*quantity
    user.elixir -= PRICES[troop][1]*quantity

    user.save()

    for _troop in army.troops:
        if(troop == _troop.troop_type):
            _troop.count += quantity
            break;
    army.save()
    return {"status": "success", "troops":f"{troop}: {quantity}"}, 201


### just to see if user is broke or not
## if is can buy= false
@train_bp.get("/buy")
@jwt_required()
def can_buy():
    quantity = request.args.get("quantity")
    troop = request.args.get("troop")

    if not quantity: return {"status": "No quantity in request"}, 404
    if not troop: return {"status": "No troop in request"}, 404

    if troop not in PRICES.keys(): return {"status": f"{troop} is not a valid kind of troop"}, 403

    user = User.objects(user_id=get_jwt_identity()).first()
    if not user: return {"status": "No user"}, 404

    if(
        user.gold > PRICES[troop][0]*(quantity+1)
        or user.elixir > PRICES[troop][1]*(quantity+1)
    ):
        return{
            "status": "success",
            "can_buy": False
        }, 200
    return {
        "status": "success",
        "can_buy": True
    }, 200
    