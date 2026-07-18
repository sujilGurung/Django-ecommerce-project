# pyrefly: ignore [missing-import]
from rest_framework.response import Response
from django.db.models import Q
# pyrefly: ignore [missing-import]
from rest_framework.decorators import api_view, permission_classes
# pyrefly: ignore [missing-import]
from rest_framework.permissions import IsAuthenticated, AllowAny
# pyrefly: ignore [missing-import]
from django.contrib.auth.models import User
from .serializers import RegisterSerializer, UserSerializer
# pyrefly: ignore [missing-import]
from rest_framework import status
# pyrefly: ignore [missing-import]
from .models import Category, Product, Cart, CartItem, Order, OrderItem
# pyrefly: ignore [missing-import]
from django.contrib.auth.models import User
from .serializers import CategorySerializer, ProductSerializer, CartItemSerializer, CartSerializer, OrderSerializer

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
        serializer = ProductSerializer(product, context = {"request": request})
        return Response(serializer.data)
    except Product.DoesnotExist:
        return Response({"error": "Prodict Doesnot Exist"}, status=404)
        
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
    return Response (serializer.data)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id = request.data.get("product_id")
    product = Product.objects.get(id=product_id)
    cart, created = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)
    if not created:
        item.quantity += 1
        item.save()
    return Response({'message': "Product added to cart", "cart":CartSerializer(cart).data})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    item_id = request.data.get("item_id")
    quantity = request.data.get("quantity")

    if not item_id or quantity is None:
        return Response({"message": "Item ID and qunatity are required"}, status=400)
    try:
        item=CartItem.objects.get(id=item_id)
        if int(quantity)<1:
            item.delete()
            return Response({"error":"Quantity must be atleast 1"}, status=400)
        item.quantity=quantity
        item.save()
        serializer=CartItemSerializer(item)
        return Response(serializer.data)
    except CartItem.DoesNotExist:
        return Response({"error":"Cart item not found"}, status=400)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    item_id = request.data.get('item_id')
    CartItem.objects.filter(id=item_id).delete()
    return Response({'message': 'Item removed from cart'})

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_order(request):
    try:
        data=request.data
        name=data.get('name')
        address=data.get('address')
        phone=data.get('phone')
        payment_method=data.get('payment_method', 'COD')

        #validate phone number
        if not phone.isdigit() or len(phone) < 10:
            return Response({"error": "Invalid Phone number"}, status = 400)

        # Get user cart
        cart, created = Cart.objects.get_or_create(user=request.user)
        if not cart or not cart.items.exists():
            return Response({"message": "Cart is empty"}, status=400)

        total = sum([item.product.final_price * item.quantity for item in cart.items.all()])

        # Create the Order
        order = Order.objects.create(
            user=request.user,
            name=name,
            address=address,
            phone=phone,
            payment_method=payment_method,
            total_price=total,
        )

        # Create OrderItems from CartItems
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.final_price
            )

        # Clear the cart (delete cart items)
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
    serializer= RegisterSerializer(data=request.data)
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