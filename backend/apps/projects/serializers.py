"""
NEXORA — Projects Serializers
"""
from rest_framework import serializers
from .models import Project, Tier, ProjectMedia, ProjectUpdate
from .utils import calculate_progress, calculate_days_remaining


class TierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tier
        fields = '__all__'
        read_only_fields = ['id', 'project', 'created_at']


class ProjectMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectMedia
        fields = '__all__'
        read_only_fields = ['id', 'project', 'created_at']


class ProjectUpdateSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = ProjectUpdate
        fields = '__all__'
        read_only_fields = ['id', 'project', 'author', 'published_at', 'updated_at']

    def get_author_name(self, obj):
        # CORRECTION: full_name est une @property, pas get_full_name()
        return obj.author.full_name or obj.author.email


class ProjectListSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.first_name', read_only=True)
    progress_percentage = serializers.SerializerMethodField()
    days_remaining = serializers.SerializerMethodField()
    investors_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'slug', 'description_short', 'sector', 'target_amount',
            'raised_amount', 'status', 'end_date', 'owner_name',
            'cover_image', 'progress_percentage', 'days_remaining', 'investors_count'
        ]

    def get_progress_percentage(self, obj):
        return calculate_progress(obj.raised_amount, obj.target_amount)

    def get_days_remaining(self, obj):
        return calculate_days_remaining(obj.end_date)

    def get_investors_count(self, obj):
        if hasattr(obj, 'investments'):
            return obj.investments.filter(status='CONFIRMED').values('investor').distinct().count()
        return 0


class ProjectDetailSerializer(serializers.ModelSerializer):
    tiers = TierSerializer(many=True, read_only=True)
    media = ProjectMediaSerializer(many=True, read_only=True)
    updates = ProjectUpdateSerializer(many=True, read_only=True)
    
    owner_info = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()
    days_remaining = serializers.SerializerMethodField()
    investors_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = '__all__'

    def get_owner_info(self, obj):
        return {
            "id": obj.owner.id,
            # CORRECTION: full_name est une @property, pas get_full_name()
            "name": obj.owner.full_name or obj.owner.email,
        }

    def get_progress_percentage(self, obj):
        return calculate_progress(obj.raised_amount, obj.target_amount)

    def get_days_remaining(self, obj):
        return calculate_days_remaining(obj.end_date)

    def get_investors_count(self, obj):
        if hasattr(obj, 'investments'):
            return obj.investments.filter(status='CONFIRMED').values('investor').distinct().count()
        return 0


class CreateProjectSerializer(serializers.ModelSerializer):
    tiers = TierSerializer(many=True, required=False)

    class Meta:
        model = Project
        fields = [
            'title', 'description_short', 'description_long', 'sector',
            'target_amount', 'currency', 'start_date', 'end_date',
            'cover_image', 'video_url', 'pitch_deck_url', 'tiers'
        ]

    def create(self, validated_data):
        tiers_data = validated_data.pop('tiers', [])
        project = Project.objects.create(**validated_data)
        for tier_data in tiers_data:
            Tier.objects.create(project=project, **tier_data)
        return project


class UpdateProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = [
            'title', 'description_short', 'description_long', 'sector',
            'target_amount', 'currency', 'start_date', 'end_date',
            'cover_image', 'video_url', 'pitch_deck_url'
        ]