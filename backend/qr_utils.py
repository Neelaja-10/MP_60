import qrcode

def generate_qr(item_id):
    img = qrcode.make(f"ITEM:{item_id}")
    img.save(f"qrcodes/item_{item_id}.png")