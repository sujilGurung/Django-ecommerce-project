from django.contrib import admin

# Register your models here.
from .models import Category, Product, UserProfile, Order, OrderItem

class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'discount_percentage', 'discount_amount', 'final_price')
    readonly_fields = ('final_price',)

admin.site.register(Category)
admin.site.register(Product, ProductAdmin)
admin.site.register(UserProfile)
admin.site.register(Order)
admin.site.register(OrderItem)
