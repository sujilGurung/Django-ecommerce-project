# pyrefly: ignore [missing-import]
from rest_framework.response import Response
# pyrefly: ignore [missing-import]
from django.db.models import Q
# pyrefly: ignore [missing-import]
from rest_framework.decorators import api_view, permission_classes
# pyrefly: ignore [missing-import]
from rest_framework.permissions import IsAuthenticated, AllowAny
# pyrefly: ignore [missing-import]
from django.contrib.auth.models import User
# pyrefly: ignore [missing-import]
from rest_framework import status
# pyrefly: ignore [missing-import]
from django.db import transaction
from .models import Category, Product, ProductVariant, Cart, CartItem, Order, OrderItem
from .serializers import (
    RegisterSerializer, UserSerializer, CategorySerializer,
    ProductSerializer, CartItemSerializer, CartSerializer, OrderSerializer
)

@api_view(["GET"])
def get_products(request):
    search = request.GET.get('search', '')
    category = request.GET.get('category', '')

    products = Product.objects.all().order_by('-created_at')

    if search:
        products = products.filter(
            Q(name__icontains=search) | Q(description__icontains=search)
        )
    
    if category:
        products = products.filter(category__name__iexact=category)

    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)

@api_view(["GET"])
def get_product(request, pk):
    try:
        product = Product.objects.get(id=pk)
        serializer = ProductSerializer(product, context={"request": request})
        return Response(serializer.data)
    except Product.DoesNotExist:
        return Response({"error": "Product does not exist"}, status=404)
        
@api_view(["GET"])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id = request.data.get("product_id")
    color = request.data.get("color", "") or ""
    size = request.data.get("size", "") or ""

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({"error": "Product does not exist"}, status=404)

    # Check stock if variants exist
    variants = product.variants.all()
    variant = None
    if variants.exists():
        variant = variants.filter(color=color, size=size).first()
        if not variant:
            if not color and not size and variants.count() == 1:
                variant = variants.first()
                color = variant.color
                size = variant.size
            else:
                return Response({"error": f"Selected variant ({color}/{size}) is not available."}, status=400)
        
        if variant.stock <= 0:
            return Response({"error": "Sorry, this product variation is currently out of stock."}, status=400)

    cart, _ = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(
        cart=cart,
        product=product,
        color=color,
        size=size
    )

    desired_quantity = item.quantity + 1 if not created else 1

    if variant and desired_quantity > variant.stock:
        return Response({"error": f"Cannot add more. Only {variant.stock} items available in stock."}, status=400)

    if not created:
        item.quantity = desired_quantity
        item.save()

    return Response({'message': "Product added to cart", "cart": CartSerializer(cart).data})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    item_id = request.data.get("item_id")
    quantity = request.data.get("quantity")

    if not item_id or quantity is None:
        return Response({"message": "Item ID and quantity are required"}, status=400)
    try:
        item = CartItem.objects.get(id=item_id, cart__user=request.user)
        new_qty = int(quantity)

        if new_qty < 1:
            item.delete()
            return Response({"message": "Item removed from cart"})

        # Verify stock for this variant
        variants = item.product.variants.filter(color=item.color or "", size=item.size or "")
        if variants.exists():
            variant = variants.first()
            if new_qty > variant.stock:
                return Response({"error": f"Cannot set quantity to {new_qty}. Only {variant.stock} items available in stock."}, status=400)

        item.quantity = new_qty
        item.save()
        serializer = CartItemSerializer(item)
        return Response(serializer.data)
    except CartItem.DoesNotExist:
        return Response({"error": "Cart item not found"}, status=400)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    item_id = request.data.get('item_id')
    CartItem.objects.filter(id=item_id, cart__user=request.user).delete()
    return Response({'message': 'Item removed from cart'})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def create_order(request):
    try:
        data = request.data
        name = data.get('name')
        address = data.get('address')
        phone = data.get('phone')
        payment_method = data.get('payment_method', 'COD')

        if not phone or not phone.isdigit() or len(phone) < 10:
            return Response({"error": "Invalid Phone number"}, status=400)

        cart, _ = Cart.objects.get_or_create(user=request.user)
        if not cart or not cart.items.exists():
            return Response({"message": "Cart is empty"}, status=400)

        cart_items = list(cart.items.all())

        # Validate stock for all items before making any modifications
        variants_to_update = []
        for item in cart_items:
            variants = item.product.variants.filter(color=item.color or "", size=item.size or "")
            if variants.exists():
                variant = variants.select_for_update().first()
                if variant.stock < item.quantity:
                    var_name = f"{item.color}/{item.size}" if (item.color or item.size) else "Default"
                    return Response({"error": f"Sorry, '{item.product.name}' ({var_name}) has only {variant.stock} items in stock."}, status=400)
                variants_to_update.append((variant, item.quantity))

        # Deduct stock
        for variant, qty in variants_to_update:
            variant.stock -= qty
            variant.save()

        total = sum([item.product.final_price * item.quantity for item in cart_items])

        # Create Order
        order = Order.objects.create(
            user=request.user,
            name=name,
            address=address,
            phone=phone,
            payment_method=payment_method,
            total_price=total,
        )

        # Create OrderItems
        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                color=item.color,
                size=item.size,
                quantity=item.quantity,
                price=item.product.final_price
            )

        # Clear cart items
        cart.items.all().delete()

        return Response({
            "message": "Order created successfully",
            "order_id": order.id,
        })
    except Exception as e:
        return Response({"error": str(e)}, status=500)

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({"message": "User Created Successfully", "user": UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_orders(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at')
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_order(request, pk):
    try:
        order = Order.objects.get(id=pk, user=request.user)
        serializer = OrderSerializer(order)
        return Response(serializer.data)
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)