# pyrefly: ignore [missing-import]
from django.db import models

# Create your models here.
# pyrefly: ignore [missing-import]
from django.contrib.auth.models import User
class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    def __str__(self):
        return self.name

class Product(models.Model):
    category = models.ForeignKey(Category, related_name='products', on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to='product_images/', blank=True, null=True)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="Discount in percentage (e.g., 20.00 for 20% off)")
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0, help_text="Flat discount amount (e.g., 100.00 for £100 off)")
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def final_price(self):
        price = self.price
        if price is None:
            return 0
        if self.discount_percentage > 0:
            price = price - (price * (self.discount_percentage / 100))
        if self.discount_amount > 0:
            price = price - self.discount_amount
        return max(price, 0)

    def __str__(self):
        return self.name

class ProductVariant(models.Model):
    product = models.ForeignKey(Product, related_name='variants', on_delete=models.CASCADE)
    color = models.CharField(max_length=50, blank=True, default='')
    size = models.CharField(max_length=50, blank=True, default='')
    stock = models.PositiveIntegerField(default=0)
    low_stock_threshold = models.PositiveIntegerField(default=3, help_text="Alert admin if stock is below or equal to this count")

    class Meta:
        unique_together = ('product', 'color', 'size')

    def __str__(self):
        variant_str = f"{self.color} / {self.size}".strip(" /")
        return f"{self.product.name} ({variant_str if variant_str else 'Default'}) - Stock: {self.stock}"

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    address = models.CharField(max_length=255, blank=True)
    phone_number = models.CharField(max_length=20, blank=True)

    def __str__(self):
        return self.user.username
    
PAYMENT_CHOICES = [
    ('COD', 'Cash on Delivery'),
    ('Online', 'Online Payment'),
]

class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=200, blank=True)
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    payment_method = models.CharField(max_length=10, choices=PAYMENT_CHOICES, default='COD')
    created_at = models.DateTimeField(auto_now_add=True)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"Order {self.id}"
    
class OrderItem(models.Model):
    order=models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product=models.ForeignKey(Product, on_delete=models.CASCADE)
    color=models.CharField(max_length=50, blank=True, null=True)
    size=models.CharField(max_length=50, blank=True, null=True)
    quantity=models.PositiveIntegerField(default=1)
    price=models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        variant_str = f"{self.color}/{self.size}" if (self.color or self.size) else ""
        return f"{self.quantity} x {self.product.name} {variant_str}"

class Cart(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    Created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart{self.id} for {self.user}"
    
    @property
    def total (self):
        return sum(item.subtotal for item in self.items.all())

class CartItem(models.Model):
    cart=models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    product=models.ForeignKey(Product, on_delete=models.CASCADE)
    color=models.CharField(max_length=50, blank=True, null=True)
    size=models.CharField(max_length=50, blank=True, null=True)
    quantity=models.PositiveIntegerField(default=1)

    def __str__(self):
        variant_str = f"{self.color}/{self.size}" if (self.color or self.size) else ""
        return f"{self.quantity} * {self.product.name} {variant_str}"
    
    @property
    def subtotal(self):
        return self.quantity * self.product.final_price
    
