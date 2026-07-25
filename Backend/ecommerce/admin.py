# pyrefly: ignore [missing-import]
from django.contrib import admin
# pyrefly: ignore [missing-import]
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from .models import Category, Product, ProductVariant, UserProfile, Order, OrderItem

class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1
    fields = ('color', 'size', 'stock', 'low_stock_threshold')

class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'discount_percentage', 'discount_amount', 'final_price', 'inventory_status')
    readonly_fields = ('final_price',)
    inlines = [ProductVariantInline]

    @admin.display(description='Inventory Status')
    def inventory_status(self, obj):
        variants = obj.variants.all()
        if not variants.exists():
            return mark_safe('<span style="background-color: #e5e7eb; color: #374151; padding: 3px 8px; border-radius: 9999px; font-weight: bold; font-size: 11px;">⚠️ No Variants</span>')
        
        total_stock = sum(v.stock for v in variants)
        low_stock_variants = [v for v in variants if v.stock <= v.low_stock_threshold and v.stock > 0]

        if total_stock == 0:
            return mark_safe('<span style="background-color: #fee2e2; color: #991b1b; padding: 3px 8px; border-radius: 9999px; font-weight: bold; font-size: 11px;">❌ Out of Stock</span>')
        elif low_stock_variants:
            alert_names = ", ".join([f"{v.color}/{v.size} ({v.stock} left)" for v in low_stock_variants])
            return format_html(
                '<span style="background-color: #fef3c7; color: #92400e; padding: 3px 8px; border-radius: 9999px; font-weight: bold; font-size: 11px;" title="Low Stock: {}">⚠️ Low Stock ({})</span>',
                alert_names,
                total_stock
            )
        else:
            return format_html(
                '<span style="background-color: #d1fae5; color: #065f46; padding: 3px 8px; border-radius: 9999px; font-weight: bold; font-size: 11px;">✅ In Stock ({})</span>',
                total_stock
            )

class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ('product', 'color', 'size', 'stock', 'low_stock_threshold', 'stock_warning')
    list_filter = ('color', 'size')
    search_fields = ('product__name', 'color', 'size')

    @admin.display(description='Warning')
    def stock_warning(self, obj):
        if obj.stock == 0:
            return mark_safe('<span style="color: #dc2626; font-weight: bold;">Out of stock</span>')
        elif obj.stock <= obj.low_stock_threshold:
            return format_html('<span style="color: #d97706; font-weight: bold;">Low stock! ({})</span>', obj.stock)
        return mark_safe('<span style="color: #16a34a; font-weight: bold;">OK</span>')

admin.site.register(Category)
admin.site.register(Product, ProductAdmin)
admin.site.register(ProductVariant, ProductVariantAdmin)
admin.site.register(UserProfile)
admin.site.register(Order)
admin.site.register(OrderItem)
