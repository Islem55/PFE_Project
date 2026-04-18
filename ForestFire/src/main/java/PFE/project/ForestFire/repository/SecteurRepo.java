package PFE.project.ForestFire.repository;

import PFE.project.ForestFire.entities.SecteurEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SecteurRepo extends JpaRepository<SecteurEntity, Long> {

    List<SecteurEntity> findByNomSecteur(String nomSecteur);

    List<SecteurEntity> findByNomGov(String nomGov);

    List<SecteurEntity> findByNomDele(String nomDele);

    // ✅ CORRIGÉ (relation multiple)
    @Query("SELECT s FROM SecteurEntity s JOIN s.gestionnaires g WHERE g.id = :id")
    List<SecteurEntity> findByGestionnaires_Id(@Param("id") Long id);

    // ✅ CORRIGÉ
    @Query("SELECT s FROM SecteurEntity s WHERE s.nomSecteur IN " +
            "(SELECT DISTINCT s2.nomSecteur FROM SecteurEntity s2 " +
            "JOIN s2.gestionnaires g WHERE g.id = :id)")
    List<SecteurEntity> findAllBySecteurOfGestionnaire(@Param("id") Long id);

    // ✅ CORRIGÉ
    @Query("SELECT DISTINCT s.nomSecteur FROM SecteurEntity s " +
            "JOIN s.gestionnaires g WHERE g.id = :id")
    List<String> findNomSecteurByGestionnaireId(@Param("id") Long id);

    @Query("SELECT s FROM SecteurEntity s WHERE s.nomSecteur IN :noms")
    List<SecteurEntity> findByNomSecteurIn(@Param("noms") List<String> noms);

    @Query("SELECT DISTINCT s.nomGov FROM SecteurEntity s WHERE s.id2 = :idDeux")
    String findNomGovByIdDeux(@Param("idDeux") Long idDeux);

    // ───────── AUTRES MÉTHODES (inchangées) ─────────

    @Query("SELECT DISTINCT s.nomDele FROM SecteurEntity s WHERE s.nomDele IS NOT NULL")
    List<String> findAllUsedDelegations();

    @Query("SELECT DISTINCT s.nomDele FROM SecteurEntity s " +
            "WHERE s.nomSecteur != :nomSecteur AND s.nomDele IS NOT NULL")
    List<String> findDelegationsUsedByOtherSecteurs(
            @Param("nomSecteur") String nomSecteur);

    @Query("SELECT DISTINCT s.nomGov FROM SecteurEntity s WHERE s.nomGov IS NOT NULL")
    List<String> findAllUsedGouvernorats();

    @Query("SELECT DISTINCT s.nomGov FROM SecteurEntity s " +
            "WHERE s.nomSecteur != :nomSecteur AND s.nomGov IS NOT NULL")
    List<String> findGouvernoratsUsedByOtherSecteurs(
            @Param("nomSecteur") String nomSecteur);

    @Query("SELECT DISTINCT s.nomDele FROM SecteurEntity s " +
            "WHERE s.nomGov = :nomGov AND s.nomSecteur = :nomSecteur " +
            "AND s.nomDele IS NOT NULL ORDER BY s.nomDele")
    List<String> findDistinctNomDeleByNomGovAndNomSecteur(
            @Param("nomGov") String nomGov,
            @Param("nomSecteur") String nomSecteur);

    @Query("SELECT DISTINCT s.nomDele FROM SecteurEntity s " +
            "WHERE s.nomGov = :nomGov AND s.nomDele IS NOT NULL " +
            "ORDER BY s.nomDele")
    List<String> findDelegationsByGov(@Param("nomGov") String nomGov);
}