from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0001_initial'),
    ]

    operations = [
        migrations.AlterModelTable(
            name='candidature',
            table='postule',
        ),
        migrations.CreateModel(
            name='Consultation',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('date_consultation', models.DateTimeField(auto_now_add=True)),
                ('etudiant', models.ForeignKey(on_delete=models.CASCADE, related_name='consultations', to='api.utilisateur')),
                ('university', models.ForeignKey(on_delete=models.CASCADE, related_name='consultations', to='api.universite')),
            ],
            options={
                'db_table': 'consulte',
                'unique_together': {('etudiant', 'university', 'date_consultation')},
            },
        ),
    ]
