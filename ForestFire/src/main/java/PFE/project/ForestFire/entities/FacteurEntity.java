package PFE.project.ForestFire.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "facteur")
@Data
public class FacteurEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code; // ex: 'SLOPE', 'BIO12'

    private String nom; // ex: 'Pente du terrain'

    @Enumerated(EnumType.STRING)
    private TypeFacteur typeFacteur;

    // Chemin local vers le fichier .tif enregistré
    private String localFilePath;

    @Temporal(TemporalType.TIMESTAMP)
    private Date dateImport = new Date();

    @OneToMany(mappedBy = "facteurEntity", cascade = CascadeType.ALL)

    private List<FacteurImportant> facteurImportants;
}