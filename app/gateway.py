import httpx

async def get_product_from_off(barcode: str):
    url = f"https://world.openfoodfacts.org/api/v2/product/{barcode}.json"

    async with httpx.AsyncClient() as client:
        response = await client.get(url)

        if response.status_code == 200:
            data = response.json()
            if data.get("status") == 1:  # OFF zwraca status 1, gdy produkt istnieje
                product_data = data["product"]

                # Mapowanie pól z OFF na Twoją strukturę
                return {
                    "barcode": barcode,
                    "product_name": (product_data.get("product_name") or product_data.get("product_name_en") or "Unknown product").strip(),
                    "nutrition_score": product_data.get("nutrition_grades", "u").upper(),
                    "energy_kcal": product_data.get("nutriments", {}).get("energy-kcal_100g", 0),
                    "sugars_g": product_data.get("nutriments", {}).get("sugars_100g", 0),
                    "proteins_g": product_data.get("nutriments", {}).get("proteins_100g", 0),
                    "fat_g": product_data.get("nutriments", {}).get("fat_100g", 0)
                }
        return None