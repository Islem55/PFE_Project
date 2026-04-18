package PFE.project.ForestFire.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.util.Date;

@Entity
@Table(name = "facteur_important")
@Data
public class FacteurImportant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Temporal(TemporalType.TIMESTAMP)
    private Date dateAction = new Date();

    @ManyToOne( cascade = CascadeType.ALL  )
    @JoinColumn(name = "facteur_id")
    @JsonIgnore
    private FacteurEntity facteurEntity;
}