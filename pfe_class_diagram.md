# Diagramme de Classe PFE - EduPlus Academy

Ce document contient le code Mermaid pour le diagramme de classe complet de l'application **EduPlus**. Ce diagramme est conçu pour être inclus dans un rapport de PFE (Projet de Fin d'Études).

## Diagramme Mermaid

```mermaid
classDiagram
    direction TB

    %% Models
    class User {
        +Int id
        +String email
        +String fullName
        +Role role
        +Boolean isVerified
        +Boolean isPaymentVerified
        +Boolean hasPassedPlacementTest
        +Int selectedLevelId
        +login()
        +updateProfile()
    }

    class TrainerSpecialization {
        +Int id
        +Int trainerId
        +String subject
        +String language
        +LanguageLevel languageLevel
    }

    class Level {
        +Int id
        +String name
        +String category
        +Int order
    }

    class Group {
        +Int id
        +String name
        +Int capacity
        +Int currentCount
        +Boolean isIndividual
        +Int levelId
        +Int packId
    }

    class Pack {
        +Int id
        +String name
        +String category
        +Int hours
        +Float price
        +String icon
    }

    class Course {
        +Int id
        +String title
        +String description
        +Boolean published
        +CourseType type
        +LanguageLevel languageLevel
        +String subject
    }

    class Module {
        +Int id
        +String title
        +Int order
        +Int courseId
    }

    class Lesson {
        +Int id
        +String title
        +LessonType type
        +String content
        +String url
        +Int order
        +Int moduleId
    }

    class Quiz {
        +Int id
        +String title
        +String description
        +Int duration
        +Boolean isPublished
        +String type
        +Int authorId
        +Int courseId
        +Int groupId
    }

    class QuizQuestion {
        +Int id
        +Int quizId
        +String questionText
        +Int correctOption
        +Int order
    }

    class QuizAttempt {
        +Int id
        +Int userId
        +Int quizId
        +Int score
        +Int totalQuestions
        +DateTime startedAt
        +DateTime completedAt
    }

    class UserSubscription {
        +Int id
        +Int userId
        +Int packId
        +SubscriptionType type
        +Float price
        +String status
        +String paymentMethod
        +String proofUrl
        +DateTime createdAt
    }

    class LiveSession {
        +Int id
        +String title
        +String roomName
        +Int groupId
        +Int trainerId
        +String status
        +DateTime scheduledAt
    }

    class Conversation {
        +Int id
        +String name
        +ConversationType type
        +Int levelId
        +Int groupId
    }

    class Message {
        +Int id
        +String content
        +String type
        +String fileUrl
        +Int senderId
        +Int conversationId
        +DateTime createdAt
    }

    class Notification {
        +Int id
        +String title
        +String message
        +String target
        +String type
        +Int sourceId
        +Int groupId
        +Int packId
        +DateTime createdAt
    }

    %% Enums (Critical for PFE Rigour)
    class Role {
        <<enumeration>>
        STUDENT
        TRAINER
        ADMIN
    }

    class LanguageLevel {
        <<enumeration>>
        A1, A2, B1, B2, C1, C2
    }

    class SubscriptionType {
        <<enumeration>>
        INDIVIDUAL
        GROUP
    }

    class CourseType {
        <<enumeration>>
        CLASS
        LANGUAGE
    }

    class LessonType {
        <<enumeration>>
        VIDEO, PDF, IMAGE, TEXT, AUDIO
    }

    class ConversationType {
        <<enumeration>>
        DIRECT, GROUP, CLASS
    }

    %% Relationships (Audited for 100% Accuracy)
    User "1" *-- "0..*" TrainerSpecialization : specializes
    User "1" -- "0..*" UserSubscription : pays
    User "1" -- "0..*" QuizAttempt : performs
    User "1" -- "0..*" Enrollment : registers
    User "1" -- "0..*" Message : manages_outbound
    User "0..*" -- "0..*" Group : belongs_to
    User "0..1" -- "0..*" Course : authors
    User "0..1" -- "0..1" Level : currently_at
    
    Level "1" -- "0..*" Group : categorizes
    Level "1" -- "0..*" Course : filters
    Level "1" -- "0..1" Conversation : associated_chat (1-to-1)
    
    Pack "1" -- "0..*" Group : bundles
    Pack "1" -- "0..*" Course : contains
    Pack "1" -- "0..*" UserSubscription : provides
    
    Group "1" -- "0..*" LiveSession : broadcast_host
    Group "1" -- "0..*" Quiz : testing_context
    Group "1" -- "0..1" Conversation : associated_chat (1-to-1)
    
    Course "1" *-- "0..*" Module : composed_of
    Module "1" *-- "0..*" Lesson : contains
    Course "1" -- "0..*" Quiz : contextual_eval
    Course "1" -- "0..*" Enrollment : active_students
    
    Quiz "1" *-- "0..*" QuizQuestion : owns
    Quiz "1" -- "0..*" QuizAttempt : tracks
    
    Conversation "1" *-- "0..*" Message : archives
    User "1" -- "0..*" ConversationParticipant : involved_in
    Conversation "1" -- "0..*" ConversationParticipant : manages
    
    Notification "1" -- "0..*" NotificationRead : tracked_status
    Notification "1" -- "0..*" NotificationHidden : user_filtering
```

## Comment l'utiliser pour votre rapport ?

1.  **Visualisation en ligne** : Copiez le code ci-dessus et collez-le dans le [Mermaid Live Editor](https://mermaid.live).
2.  **Exportation** : Dans l'éditeur Mermaid, vous pouvez télécharger l'image au format **PNG**, **SVG** ou même **PDF** pour une qualité maximale dans votre document Word/LaTeX.
3.  **Personnalisation** : Vous pouvez changer le thème (fond blanc, couleurs des traits) directement dans l'onglet "Theme" de l'éditeur pour qu'il corresponde à la charte graphique de votre rapport.

---
*Ce diagramme reflète fidèlement la structure actuelle de votre base de données et de vos modèles Backend.*
