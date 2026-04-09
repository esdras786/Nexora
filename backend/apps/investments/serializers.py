"""
NEXORA — Investments Serializers
"""
from rest_framework import serializers
from .models import Investment, Transaction
from apps.projects.serializers import ProjectListSerializer, TierSerializer

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'


class InvestmentCreateSerializer(serializers.Serializer):
    project_id = serializers.UUIDField()
    tier_id = serializers.UUIDField(required=False, allow_null=True)
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)


class InvestmentListSerializer(serializers.ModelSerializer):
    project_info = serializers.SerializerMethodField()
    tier_info = serializers.SerializerMethodField()

    class Meta:
        model = Investment
        fields = [
            'id', 'amount', 'currency', 'status', 
            'created_at', 'confirmed_at', 
            'project_info', 'tier_info'
        ]

    def get_project_info(self, obj):
        # On ne veut pas tout le détail, juste l'essentiel
        return {
            'id': obj.project.id,
            'title': obj.project.title,
            'slug': obj.project.slug,
            'cover_image': obj.project.cover_image,
            'status': obj.project.status,
            'target_amount': obj.project.target_amount,
            'raised_amount': obj.project.raised_amount,
        }

    def get_tier_info(self, obj):
        if obj.tier:
            return {
                'id': obj.tier.id,
                'title': obj.tier.title,
                'perks': obj.tier.perks
            }
        return None
